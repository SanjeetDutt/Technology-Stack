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
import com.superapp.webwatch.repository.WebsiteLatestCrawlProjection;
import com.superapp.webwatch.repository.WebsiteRepository;
import com.superapp.webwatch.service.WebsiteService;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebsiteServiceImplTest {

    private static final Instant FIXED_NOW = Instant.parse("2026-12-18T10:00:00Z");

    @Mock
    private WebsiteRepository websiteRepository;

    @Mock
    private CrawlHistoryRepository crawlHistoryRepository;

    @Mock
    private CrawlStatusRepository crawlStatusRepository;

    private WebsiteService service;

    @BeforeEach
    void setUp() {
        WebWatchProperties properties = new WebWatchProperties(100, null);
        Clock fixedClock = Clock.fixed(FIXED_NOW, ZoneOffset.UTC);
        service = new WebsiteServiceImpl(
                websiteRepository,
                crawlHistoryRepository,
                crawlStatusRepository,
                new WebsiteMapper(),
                properties,
                fixedClock
        );
    }

    @Test
    void shouldReturnEmptyListWhenNoActiveWebsitesExist() {
        when(websiteRepository.findActiveWebsitesWithLatestCrawl(100)).thenReturn(List.of());

        List<WebsiteSummaryResponse> results = service.getActiveWebsites();

        assertThat(results).isEmpty();
        verify(websiteRepository).findActiveWebsitesWithLatestCrawl(100);
    }

    @Test
    void shouldMapPausedAndUncrawledWebsites() {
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

    @Test
    void shouldCreateWebsiteWhenActiveLabelIsUnique() {
        CreateWebsiteRequest request = new CreateWebsiteRequest("Google India", "https://www.google.co.in");
        when(websiteRepository.existsByLabelAndDeletedAtIsNull("Google India")).thenReturn(false);
        when(websiteRepository.save(any(Website.class))).thenAnswer(inv -> {
            Website entity = inv.getArgument(0);
            entity.setId(UUID.randomUUID());
            return entity;
        });

        OperationStateResponse response = service.createWebsite(request);

        assertThat(response.state()).isTrue();
        ArgumentCaptor<Website> captor = ArgumentCaptor.forClass(Website.class);
        verify(websiteRepository).save(captor.capture());
        assertThat(captor.getValue().getLabel()).isEqualTo("Google India");
        assertThat(captor.getValue().getCreatedAt()).isEqualTo(FIXED_NOW);
        assertThat(captor.getValue().isPaused()).isFalse();
    }

    @Test
    void shouldRejectCreateWebsiteWhenActiveLabelExists() {
        CreateWebsiteRequest request = new CreateWebsiteRequest("Existing", "https://example.com");
        when(websiteRepository.existsByLabelAndDeletedAtIsNull("Existing")).thenReturn(true);

        assertThatThrownBy(() -> service.createWebsite(request))
                .isInstanceOf(DuplicateWebsiteLabelException.class);
    }

    @Test
    void shouldUpdateWebsiteWhenActiveAndLabelAvailable() {
        UUID websiteId = UUID.randomUUID();
        Website existing = Website.builder()
                .id(websiteId)
                .label("Old Label")
                .url("https://old.example/")
                .createdAt(FIXED_NOW.minusSeconds(60))
                .build();
        UpdateWebsiteRequest request = new UpdateWebsiteRequest("New Label", "https://new.example/");

        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(existing));
        when(websiteRepository.existsByLabelAndIdNotAndDeletedAtIsNull("New Label", websiteId)).thenReturn(false);

        OperationStateResponse response = service.updateWebsite(websiteId, request);

        assertThat(response.state()).isTrue();
        assertThat(existing.getLabel()).isEqualTo("New Label");
        assertThat(existing.getUrl()).isEqualTo("https://new.example/");
        verify(websiteRepository).save(existing);
    }

    @Test
    void shouldRejectUpdateWebsiteWhenAnotherActiveSiteUsesLabel() {
        UUID websiteId = UUID.randomUUID();
        Website existing = Website.builder()
                .id(websiteId)
                .label("Old Label")
                .url("https://old.example/")
                .createdAt(FIXED_NOW)
                .build();
        UpdateWebsiteRequest request = new UpdateWebsiteRequest("Taken Label", "https://new.example/");

        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(existing));
        when(websiteRepository.existsByLabelAndIdNotAndDeletedAtIsNull("Taken Label", websiteId)).thenReturn(true);

        assertThatThrownBy(() -> service.updateWebsite(websiteId, request))
                .isInstanceOf(DuplicateWebsiteLabelException.class);
    }

    @Test
    void shouldPauseResumeAndSoftDeleteWebsite() {
        UUID websiteId = UUID.randomUUID();
        Website website = Website.builder()
                .id(websiteId)
                .label("Docs")
                .url("https://docs.example/")
                .createdAt(FIXED_NOW)
                .build();
        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(website));

        assertThat(service.pauseWebsite(websiteId).state()).isTrue();
        assertThat(website.isPaused()).isTrue();

        assertThat(service.resumeWebsite(websiteId).state()).isTrue();
        assertThat(website.isPaused()).isFalse();

        assertThat(service.deleteWebsite(websiteId).state()).isTrue();
        assertThat(website.getDeletedAt()).isEqualTo(FIXED_NOW);
    }

    @Test
    void shouldThrowResourceNotFoundWhenWebsiteMissingOrDeleted() {
        UUID missingId = UUID.randomUUID();
        when(websiteRepository.findByIdAndDeletedAtIsNull(missingId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.pauseWebsite(missingId)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.resumeWebsite(missingId)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.deleteWebsite(missingId)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.markAsSeen(missingId)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.recordCrawl(missingId, new RecordCrawlRequest("CHANGE_DETECTED")))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void shouldRecordCrawlHistoryForValidStatus() {
        UUID websiteId = UUID.randomUUID();
        Website website = Website.builder()
                .id(websiteId)
                .label("Docs")
                .url("https://docs.example/")
                .createdAt(FIXED_NOW)
                .build();
        CrawlStatus status = CrawlStatus.builder().status("CHANGE_DETECTED").build();

        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(website));
        when(crawlStatusRepository.findById("CHANGE_DETECTED")).thenReturn(Optional.of(status));
        when(crawlHistoryRepository.save(any(CrawlHistory.class))).thenAnswer(inv -> inv.getArgument(0));

        OperationStateResponse response = service.recordCrawl(websiteId, new RecordCrawlRequest("CHANGE_DETECTED"));

        assertThat(response.state()).isTrue();
        ArgumentCaptor<CrawlHistory> captor = ArgumentCaptor.forClass(CrawlHistory.class);
        verify(crawlHistoryRepository).save(captor.capture());
        assertThat(captor.getValue().getWebsite()).isSameAs(website);
        assertThat(captor.getValue().getRunAt()).isEqualTo(FIXED_NOW);
        assertThat(captor.getValue().getSeenAt()).isNull();
        assertThat(captor.getValue().getStatus().getStatus()).isEqualTo("CHANGE_DETECTED");
    }

    @Test
    void shouldRejectRecordCrawlWhenStatusIsUnsupported() {
        UUID websiteId = UUID.randomUUID();
        Website website = Website.builder()
                .id(websiteId)
                .label("Docs")
                .url("https://docs.example/")
                .createdAt(FIXED_NOW)
                .build();
        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(website));
        when(crawlStatusRepository.findById("UNKNOWN")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.recordCrawl(websiteId, new RecordCrawlRequest("UNKNOWN")))
                .isInstanceOf(InvalidCrawlStatusException.class);
    }

    @Test
    void shouldMarkUnseenCrawlHistoryAsSeen() {
        UUID websiteId = UUID.randomUUID();
        Website website = Website.builder()
                .id(websiteId)
                .label("Docs")
                .url("https://docs.example/")
                .createdAt(FIXED_NOW)
                .build();
        when(websiteRepository.findByIdAndDeletedAtIsNull(websiteId)).thenReturn(Optional.of(website));
        when(crawlHistoryRepository.markUnseenAsSeen(websiteId, FIXED_NOW)).thenReturn(1);

        OperationStateResponse response = service.markAsSeen(websiteId);

        assertThat(response.state()).isTrue();
        verify(crawlHistoryRepository).markUnseenAsSeen(websiteId, FIXED_NOW);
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
