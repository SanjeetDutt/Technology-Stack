package com.superapp.webwatch.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Domain event contract reserved for asynchronous change-detected notifications.
 */
public record ChangeDetectedEvent(
        UUID websiteId,
        String label,
        String url,
        Instant detectedAt
) {
}
