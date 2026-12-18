package com.superapp.webwatch.service.impl;

import com.superapp.webwatch.config.WebWatchProperties;
import com.superapp.webwatch.dto.CreateWebsiteRequest;
import com.superapp.webwatch.dto.OperationStateResponse;
import com.superapp.webwatch.dto.RecordCrawlRequest;
import com.superapp.webwatch.dto.UpdateWebsiteRequest;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.exception.DuplicateWebsiteLabelException;
import com.superapp.webwatch.exception.InvalidCrawlStatusException;
import com.superapp.webwatch.exception.ResourceNotFoundException;
import com.superapp.webwatch.mapper.WebsiteMapper;
import com.superapp.webwatch.model.CrawlHistory;
import com.superapp.webwatch.model.CrawlStatus;
import com.superapp.webwatch.model.Website;
import com.superapp.webwatch.repository.CrawlHistoryRepository;
import com.superapp.webwatch.repository.CrawlStatusRepository;
import com.superapp.webwatch.repository.WebsiteRepository;
import com.superapp.webwatch.service.WebsiteService;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Concrete {@link WebsiteService} implementation backed by Spring Data JPA repositories.
 */
@Service
public class WebsiteServiceImpl implements WebsiteService {

    private static final Logger log = LoggerFactory.getLogger(WebsiteServiceImpl.class);

    private final WebsiteRepository websiteRepository;
    private final CrawlHistoryRepository crawlHistoryRepository;
    private final CrawlStatusRepository crawlStatusRepository;
    private final WebsiteMapper websiteMapper;
    private final WebWatchProperties properties;
    private final Clock clock;

    public WebsiteServiceImpl(
            WebsiteRepository websiteRepository,
            CrawlHistoryRepository crawlHistoryRepository,
            CrawlStatusRepository crawlStatusRepository,
            WebsiteMapper websiteMapper,
            WebWatchProperties properties,
            Clock clock
    ) {
        this.websiteRepository = websiteRepository;
        this.crawlHistoryRepository = crawlHistoryRepository;
        this.crawlStatusRepository = crawlStatusRepository;
        this.websiteMapper = websiteMapper;
        this.properties = properties;
        this.clock = clock;
    }

    @Override
    @Transactional(readOnly = true)
    public List<WebsiteSummaryResponse> getActiveWebsites() {
        List<WebsiteSummaryResponse> results = websiteRepository
                .findActiveWebsitesWithLatestCrawl(properties.maxResults())
                .stream()
                .map(websiteMapper::toSummaryResponse)
                .toList();

        log.debug("Fetched active websites count={}", results.size());
        return results;
    }

    @Override
    @Transactional
    public OperationStateResponse createWebsite(CreateWebsiteRequest request) {
        validateUniqueActiveLabel(request.label(), null);

        Website saved = websiteRepository.save(websiteMapper.toNewEntity(request, clock.instant()));
        log.info("Website monitor created websiteId={} label={}", saved.getId(), saved.getLabel());
        return new OperationStateResponse(true);
    }

    @Override
    @Transactional
    public OperationStateResponse updateWebsite(UUID websiteId, UpdateWebsiteRequest request) {
        Website website = findActiveWebsiteOrThrow(websiteId);
        validateUniqueActiveLabel(request.label(), websiteId);

        website.setLabel(request.label());
        website.setUrl(request.url());
        websiteRepository.save(website);

        log.info("Website monitor updated websiteId={} label={}", websiteId, website.getLabel());
        return new OperationStateResponse(true);
    }

    @Override
    @Transactional
    public OperationStateResponse pauseWebsite(UUID websiteId) {
        return setPauseState(websiteId, true);
    }

    @Override
    @Transactional
    public OperationStateResponse resumeWebsite(UUID websiteId) {
        return setPauseState(websiteId, false);
    }

    @Override
    @Transactional
    public OperationStateResponse deleteWebsite(UUID websiteId) {
        Website website = findActiveWebsiteOrThrow(websiteId);
        website.setDeletedAt(clock.instant());
        websiteRepository.save(website);

        log.info("Website monitor soft-deleted websiteId={}", websiteId);
        return new OperationStateResponse(true);
    }

    @Override
    @Transactional
    public OperationStateResponse recordCrawl(UUID websiteId, RecordCrawlRequest request) {
        Website website = findActiveWebsiteOrThrow(websiteId);
        CrawlStatus crawlStatus = findCrawlStatusOrThrow(request.status());
        CrawlHistory entry = websiteMapper.toCrawlHistoryEntity(website, crawlStatus, clock.instant());

        CrawlHistory saved = crawlHistoryRepository.save(entry);
        log.info("Crawl history recorded websiteId={} crawlId={} status={}",
                websiteId, saved.getId(), crawlStatus.getStatus());
        return new OperationStateResponse(true);
    }

    @Override
    @Transactional
    public OperationStateResponse markAsSeen(UUID websiteId) {
        findActiveWebsiteOrThrow(websiteId);
        Instant seenAt = clock.instant();
        int updatedCount = crawlHistoryRepository.markUnseenAsSeen(websiteId, seenAt);

        log.info("Marked unseen crawl history as seen websiteId={} updatedCount={}", websiteId, updatedCount);
        return new OperationStateResponse(true);
    }

    private OperationStateResponse setPauseState(UUID websiteId, boolean paused) {
        Website website = findActiveWebsiteOrThrow(websiteId);
        website.setPaused(paused);
        websiteRepository.save(website);

        log.info("Website monitoring state updated websiteId={} isPaused={}", websiteId, paused);
        return new OperationStateResponse(true);
    }

    private Website findActiveWebsiteOrThrow(UUID websiteId) {
        return websiteRepository.findByIdAndDeletedAtIsNull(websiteId)
                .orElseThrow(() -> new ResourceNotFoundException("Website not found for id: " + websiteId));
    }

    private void validateUniqueActiveLabel(String label, UUID excludedId) {
        boolean exists = excludedId == null
                ? websiteRepository.existsByLabelAndDeletedAtIsNull(label)
                : websiteRepository.existsByLabelAndIdNotAndDeletedAtIsNull(label, excludedId);
        if (exists) {
            throw new DuplicateWebsiteLabelException("A website with label '" + label + "' already exists.");
        }
    }

    private CrawlStatus findCrawlStatusOrThrow(String status) {
        return crawlStatusRepository.findById(status)
                .orElseThrow(() -> new InvalidCrawlStatusException("Unsupported crawl status: " + status));
    }
}
