package com.superapp.webwatch.service;

import com.superapp.webwatch.config.WebWatchProperties;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.mapper.WebsiteMapper;
import com.superapp.webwatch.repository.WebsiteRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business service for querying monitored websites and their latest crawl state.
 */
@Service
public class WebsiteService {

    private static final Logger log = LoggerFactory.getLogger(WebsiteService.class);

    private final WebsiteRepository websiteRepository;
    private final WebsiteMapper websiteMapper;
    private final WebWatchProperties properties;

    public WebsiteService(
            WebsiteRepository websiteRepository,
            WebsiteMapper websiteMapper,
            WebWatchProperties properties
    ) {
        this.websiteRepository = websiteRepository;
        this.websiteMapper = websiteMapper;
        this.properties = properties;
    }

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
}
