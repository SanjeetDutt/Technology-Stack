package com.superapp.webwatch.service.impl;

import com.superapp.webwatch.config.WebWatchProperties;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.mapper.WebsiteMapper;
import com.superapp.webwatch.repository.WebsiteLatestCrawlProjection;
import com.superapp.webwatch.repository.WebsiteRepository;
import com.superapp.webwatch.service.WebsiteService;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebsiteServiceImplTest {

    @Mock
    private WebsiteRepository websiteRepository;

    @Test
    void shouldReturnEmptyListWhenNoActiveWebsitesExist() {
        WebWatchProperties properties = new WebWatchProperties(500, null);
        WebsiteService service = new WebsiteServiceImpl(websiteRepository, new WebsiteMapper(), properties);
        when(websiteRepository.findActiveWebsitesWithLatestCrawl(500)).thenReturn(List.of());

        List<WebsiteSummaryResponse> results = service.getActiveWebsites();

        assertThat(results).isEmpty();
        verify(websiteRepository).findActiveWebsitesWithLatestCrawl(500);
    }

    @Test
    void shouldMapPausedAndUncrawledWebsites() {
        WebWatchProperties properties = new WebWatchProperties(100, null);
        WebsiteService service = new WebsiteServiceImpl(websiteRepository, new WebsiteMapper(), properties);

        UUID id1 = UUID.randomUUID();
        UUID id2 = UUID.randomUUID();
        Instant runAt = Instant.parse("2026-12-12T00:00:00Z");

        when(websiteRepository.findActiveWebsitesWithLatestCrawl(100)).thenReturn(List.of(
                projection(id1, "Site A", "https://a.example/", false, Timestamp.from(runAt), null, "CHANGE_DETECTED"),
                projection(id2, "Site B", "https://b.example/", true, null, null, null)
        ));

        List<WebsiteSummaryResponse> results = service.getActiveWebsites();

        assertThat(results).hasSize(2);
        assertThat(results.get(0).id()).isEqualTo(id1);
        assertThat(results.get(0).status()).isEqualTo("CHANGE_DETECTED");
        assertThat(results.get(1).id()).isEqualTo(id2);
        assertThat(results.get(1).isPaused()).isTrue();
        assertThat(results.get(1).lastRun()).isNull();
    }

    private WebsiteLatestCrawlProjection projection(
            UUID id,
            String label,
            String url,
            boolean paused,
            Timestamp lastRun,
            Timestamp lastSeen,
            String status
    ) {
        return new WebsiteLatestCrawlProjection() {
            @Override
            public String getId() {
                return id.toString();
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
                return paused;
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
        };
    }
}
