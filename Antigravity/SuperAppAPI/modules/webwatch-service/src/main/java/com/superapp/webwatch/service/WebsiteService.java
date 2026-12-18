package com.superapp.webwatch.service;

import com.superapp.webwatch.dto.CreateWebsiteRequest;
import com.superapp.webwatch.dto.OperationStateResponse;
import com.superapp.webwatch.dto.RecordCrawlRequest;
import com.superapp.webwatch.dto.UpdateWebsiteRequest;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import java.util.List;
import java.util.UUID;

/**
 * Business contract for managing monitored websites and recording crawl history.
 */
public interface WebsiteService {

    List<WebsiteSummaryResponse> getActiveWebsites();

    OperationStateResponse createWebsite(CreateWebsiteRequest request);

    OperationStateResponse updateWebsite(UUID websiteId, UpdateWebsiteRequest request);

    OperationStateResponse pauseWebsite(UUID websiteId);

    OperationStateResponse resumeWebsite(UUID websiteId);

    OperationStateResponse deleteWebsite(UUID websiteId);

    OperationStateResponse recordCrawl(UUID websiteId, RecordCrawlRequest request);

    OperationStateResponse markAsSeen(UUID websiteId);
}
