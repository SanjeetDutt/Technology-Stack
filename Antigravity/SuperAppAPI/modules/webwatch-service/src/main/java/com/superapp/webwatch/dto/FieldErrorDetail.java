package com.superapp.webwatch.dto;

/**
 * Immutable validation field error entry returned inside {@link ErrorResponse}.
 */
public record FieldErrorDetail(
        String field,
        String message
) {
}
