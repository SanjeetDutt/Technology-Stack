package com.superapp.webwatch.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Externalized configuration properties for WebWatch query limits and OpenAPI metadata.
 */
@ConfigurationProperties(prefix = "superapp.webwatch")
public record WebWatchProperties(
        int maxResults,
        OpenApiMetadata openapi
) {

    public static final int DEFAULT_MAX_RESULTS = 1000;

    public WebWatchProperties {
        if (maxResults <= 0) {
            maxResults = DEFAULT_MAX_RESULTS;
        }
    }

    /**
     * Externalized OpenAPI specification metadata.
     */
    public record OpenApiMetadata(
            String title,
            String version,
            String description,
            String serverUrl
    ) {
    }
}
