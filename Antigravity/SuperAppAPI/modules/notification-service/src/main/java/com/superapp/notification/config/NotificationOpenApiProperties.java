package com.superapp.notification.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Externalized OpenAPI metadata properties for Notification Service.
 */
@ConfigurationProperties(prefix = "superapp.notification.openapi")
public record NotificationOpenApiProperties(
        String title,
        String version,
        String description,
        String serverUrl
) {
}
