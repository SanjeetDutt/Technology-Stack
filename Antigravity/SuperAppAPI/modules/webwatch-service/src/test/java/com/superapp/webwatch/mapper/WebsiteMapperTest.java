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
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class WebsiteMapperTest {

    private final WebsiteMapper mapper = new WebsiteMapper();

    @Test
    void shouldMapProjectionWithNullableCrawlFields() {
        UUID websiteId = UUID.fromString("550e8400-e29b-41d4-a716-446655440000");
        WebsiteLatestCrawlProjection projection = new StubProjection(
                websiteId.toString(),
                "Docs Site",
                "https://docs.example.com/",
                true,
                null,
                null,
                null
        );

        WebsiteSummaryResponse response = mapper.toSummaryResponse(projection);

        assertThat(response.id()).isEqualTo(websiteId);
        assertThat(response.label()).isEqualTo("Docs Site");
        assertThat(response.url()).isEqualTo("https://docs.example.com/");
        assertThat(response.isPaused()).isTrue();
        assertThat(response.lastRun()).isNull();
        assertThat(response.lastSeen()).isNull();
        assertThat(response.status()).isNull();
    }

    @Test
    void shouldMapProjectionWithCrawlTimestamps() {
        UUID websiteId = UUID.fromString("550e8400-e29b-41d4-a716-446655440001");
        Instant runAt = Instant.parse("2026-12-12T00:00:00Z");
        Instant seenAt = Instant.parse("2026-12-12T01:00:00Z");
        WebsiteLatestCrawlProjection projection = new StubProjection(
                websiteId.toString(),
                "Main Site",
                "https://site.com/",
                false,
                Timestamp.from(runAt),
                Timestamp.from(seenAt),
                "CHANGE_DETECTED"
        );

        WebsiteSummaryResponse response = mapper.toSummaryResponse(projection);

        assertThat(response.id()).isEqualTo(websiteId);
        assertThat(response.isPaused()).isFalse();
        assertThat(response.lastRun()).isEqualTo(runAt);
        assertThat(response.lastSeen()).isEqualTo(seenAt);
        assertThat(response.status()).isEqualTo("CHANGE_DETECTED");
    }

    @Test
    void shouldMapCreateRequestToWebsiteEntityWithDefaults() {
        Instant now = Instant.parse("2026-12-18T10:00:00Z");
        CreateWebsiteRequest request = new CreateWebsiteRequest("Google India", "https://www.google.co.in");

        Website entity = mapper.toNewEntity(request, now);

        assertThat(entity.getLabel()).isEqualTo("Google India");
        assertThat(entity.getUrl()).isEqualTo("https://www.google.co.in");
        assertThat(entity.getCreatedAt()).isEqualTo(now);
        assertThat(entity.isPaused()).isFalse();
        assertThat(entity.getDeletedAt()).isNull();
    }

    @Test
    void shouldMapCrawlHistoryEntityWithNullSeenAt() {
        Instant runAt = Instant.parse("2026-12-18T10:00:00Z");
        Website website = Website.builder()
                .id(UUID.randomUUID())
                .label("Site")
                .url("https://site.com/")
                .createdAt(runAt)
                .build();
        CrawlStatus status = CrawlStatus.builder().status("CHANGE_DETECTED").build();

        CrawlHistory history = mapper.toCrawlHistoryEntity(website, status, runAt);

        assertThat(history.getWebsite()).isSameAs(website);
        assertThat(history.getStatus()).isSameAs(status);
        assertThat(history.getRunAt()).isEqualTo(runAt);
        assertThat(history.getSeenAt()).isNull();
    }

    private record StubProjection(
            String id,
            String label,
            String url,
            Boolean isPaused,
            Timestamp lastRun,
            Timestamp lastSeen,
            String status
    ) implements WebsiteLatestCrawlProjection {
        @Override
        public String getId() {
            return id;
        }

        @Override
        public String getLabel() {
            return label;
        }

        @Override
        public String getUrl() {
            return url;
        }

        @Override
        public Boolean getIsPaused() {
            return isPaused;
        }

        @Override
        public Timestamp getLastRun() {
            return lastRun;
        }

        @Override
        public Timestamp getLastSeen() {
            return lastSeen;
        }

        @Override
        public String getStatus() {
            return status;
        }
    }
}
