package com.superapp.webwatch.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Immutable request payload for recording a new crawl history outcome.
 */
@Schema(description = "Request payload to record a crawl execution outcome")
public record RecordCrawlRequest(
        @NotBlank(message = "Status must not be blank")
        @Size(max = STATUS_MAX_LENGTH, message = "Status must not exceed 255 characters")
        @Schema(description = "Crawl outcome status from crawl_status lookup table", example = "CHANGE_DETECTED")
        String status
) {

    // Matches crawl_status.status VARCHAR(255) column capacity
    public static final int STATUS_MAX_LENGTH = 255;

    public RecordCrawlRequest {
        status = status == null ? null : status.trim();
    }
}
