package com.superapp.gateway.dto;

import java.time.Instant;
import java.util.List;

/**
 * Standardized immutable error payload returned by the API Gateway.
 */
public record ErrorResponse(
        Instant timestamp,
        int status,
        String errorCode,
        String message,
        String path,
        String traceId,
        List<FieldErrorDetail> fieldErrors
) {

    public ErrorResponse {
        fieldErrors = fieldErrors == null ? List.of() : List.copyOf(fieldErrors);
    }
}
