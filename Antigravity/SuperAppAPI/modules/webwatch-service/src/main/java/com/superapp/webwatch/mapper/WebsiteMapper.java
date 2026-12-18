package com.superapp.webwatch.mapper;

import com.superapp.webwatch.dto.CreateWebsiteRequest;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.model.CrawlHistory;
import com.superapp.webwatch.model.CrawlStatus;
import com.superapp.webwatch.model.Website;
import com.superapp.webwatch.repository.WebsiteLatestCrawlProjection;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Maps between WebWatch persistence models/projections and immutable API records.
 */
@Component
public class WebsiteMapper {

    public WebsiteSummaryResponse toSummaryResponse(WebsiteLatestCrawlProjection projection) {
        return new WebsiteSummaryResponse(
                UUID.fromString(projection.getId()),
                projection.getLabel(),
                projection.getUrl(),
                Boolean.TRUE.equals(projection.getIsPaused()),
                toInstant(projection.getLastRun()),
                toInstant(projection.getLastSeen()),
                projection.getStatus()
        );
    }

    public Website toNewEntity(CreateWebsiteRequest request, Instant createdAt) {
        return Website.builder()
                .label(request.label())
                .url(request.url())
                .createdAt(createdAt)
                .build();
    }

    public CrawlHistory toCrawlHistoryEntity(Website website, CrawlStatus status, Instant runAt) {
        return CrawlHistory.builder()
                .website(website)
                .runAt(runAt)
                .status(status)
                .build();
    }

    private Instant toInstant(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toInstant();
    }
}
