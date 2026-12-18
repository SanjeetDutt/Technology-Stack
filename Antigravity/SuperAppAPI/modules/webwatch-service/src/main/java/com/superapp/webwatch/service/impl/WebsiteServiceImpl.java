package com.superapp.webwatch.service.impl;

import com.superapp.webwatch.config.WebWatchProperties;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.mapper.WebsiteMapper;
import com.superapp.webwatch.repository.WebsiteRepository;
import com.superapp.webwatch.service.WebsiteService;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Concrete {@link WebsiteService} implementation backed by {@link WebsiteRepository}.
 */
@Service
public class WebsiteServiceImpl implements WebsiteService {

    private static final Logger log = LoggerFactory.getLogger(WebsiteServiceImpl.class);

    private final WebsiteRepository websiteRepository;
    private final WebsiteMapper websiteMapper;
    private final WebWatchProperties properties;

    public WebsiteServiceImpl(
            WebsiteRepository websiteRepository,
            WebsiteMapper websiteMapper,
            WebWatchProperties properties
    ) {
        this.websiteRepository = websiteRepository;
        this.websiteMapper = websiteMapper;
        this.properties = properties;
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
}
