package com.superapp.webwatch.model;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class WebsiteTest {

    @Test
    void builderShouldPreserveDefaultPausedFlagAsFalse() {
        Instant now = Instant.parse("2026-12-12T00:00:00Z");
        Website website = Website.builder()
                .label("Docs")
                .url("https://docs.example.com/")
                .createdAt(now)
                .build();

        assertThat(website.getLabel()).isEqualTo("Docs");
        assertThat(website.getUrl()).isEqualTo("https://docs.example.com/");
        assertThat(website.getCreatedAt()).isEqualTo(now);
        assertThat(website.isPaused()).isFalse();
        assertThat(website.getDeletedAt()).isNull();
    }

    @Test
    void builderAndSettersShouldWorkAcrossEntities() {
        UUID id = UUID.randomUUID();
        Instant now = Instant.parse("2026-12-12T00:00:00Z");
        Website website = Website.builder()
                .id(id)
                .label("Site")
                .url("https://site.example.com/")
                .createdAt(now)
                .isPaused(true)
                .build();
        CrawlStatus status = CrawlStatus.builder()
                .status("CHANGE_DETECTED")
                .build();
        CrawlHistory history = CrawlHistory.builder()
                .website(website)
                .runAt(now)
                .status(status)
                .build();

        assertThat(website.isPaused()).isTrue();
        assertThat(history.getWebsite()).isSameAs(website);
        assertThat(history.getStatus().getStatus()).isEqualTo("CHANGE_DETECTED");
    }
}
