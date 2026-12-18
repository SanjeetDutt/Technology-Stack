package com.superapp.webwatch.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Immutable operation outcome payload returned by WebWatch write and lifecycle endpoints.
 */
@Schema(description = "Boolean operation outcome payload")
public record OperationStateResponse(
        @Schema(description = "True when the operation succeeded", example = "true")
        boolean state
) {
}
