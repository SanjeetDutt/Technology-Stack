package com.superapp.webwatch.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.superapp.webwatch.dto.validation.ValidHttpUrl;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Immutable request payload for updating an existing website's label and URL.
 */
@Schema(description = "Request payload to update an existing website monitor")
public record UpdateWebsiteRequest(
        @NotBlank(message = "Label must not be blank")
        @Size(max = LABEL_MAX_LENGTH, message = "Label must not exceed 255 characters")
        @Schema(description = "Human-readable label unique among active websites", example = "Url label")
        String label,

        @JsonProperty("URL")
        @JsonAlias("url")
        @NotBlank(message = "URL must not be blank")
        @Size(max = URL_MAX_LENGTH, message = "URL must not exceed 2048 characters")
        @ValidHttpUrl
        @Schema(name = "URL", description = "Updated target HTTP/HTTPS website URL", example = "https://site.com/")
        String url
) {

    // Matches website.label VARCHAR(255) column capacity
    public static final int LABEL_MAX_LENGTH = 255;
    // Matches website.URL VARCHAR(2048) column capacity
    public static final int URL_MAX_LENGTH = 2048;

    public UpdateWebsiteRequest {
        label = label == null ? null : label.trim();
        url = url == null ? null : url.trim();
    }
}
