package com.superapp.webwatch.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;

/**
 * Immutable summary payload representing an active monitored website and its latest crawl outcome.
 */
@Schema(description = "Active monitored website with its latest crawl status")
public record WebsiteSummaryResponse(
        @Schema(description = "Unique website identifier", example = "550e8400-e29b-41d4-a716-446655440000")
        UUID id,

        @Schema(description = "Human-readable unique website label", example = "Url label")
        String label,

        @JsonProperty("URL")
        @Schema(name = "URL", description = "Monitored target website URL", example = "https://site.com/")
        String url,

        @Schema(description = "Indicates whether scheduled monitoring is paused", example = "false")
        boolean isPaused,

        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
        @Schema(
                description = "UTC ISO-8601 timestamp of the latest crawl execution",
                example = "2026-12-12T00:00:00Z",
                nullable = true
        )
        Instant lastRun,

        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
        @Schema(
                description = "UTC ISO-8601 timestamp when the latest crawl was acknowledged",
                example = "2026-12-12T00:05:00Z",
                nullable = true
        )
        Instant lastSeen,

        @Schema(description = "Latest crawl status code", example = "CHANGE_DETECTED", nullable = true)
        String status
) {
}
