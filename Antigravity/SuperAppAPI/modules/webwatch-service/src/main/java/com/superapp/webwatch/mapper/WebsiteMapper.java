package com.superapp.webwatch.mapper;

import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.repository.WebsiteLatestCrawlProjection;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Maps database projections to immutable WebWatch API response records.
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

    private Instant toInstant(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toInstant();
    }
}
