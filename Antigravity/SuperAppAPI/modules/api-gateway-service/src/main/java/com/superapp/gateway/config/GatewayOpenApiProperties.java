package com.superapp.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Externalized OpenAPI metadata properties for the API Gateway.
 */
@ConfigurationProperties(prefix = "superapp.gateway.openapi")
public record GatewayOpenApiProperties(
        String title,
        String version,
        String description,
        String serverUrl
) {
}
