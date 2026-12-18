package com.superapp.webwatch.controller;

import com.superapp.webwatch.dto.CreateWebsiteRequest;
import com.superapp.webwatch.dto.ErrorResponse;
import com.superapp.webwatch.dto.OperationStateResponse;
import com.superapp.webwatch.dto.RecordCrawlRequest;
import com.superapp.webwatch.dto.UpdateWebsiteRequest;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.service.WebsiteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Thin REST controller exposing WebWatch website monitoring and crawl history endpoints.
 */
@RestController
@RequestMapping("/api/v1/web-watch")
@Tag(name = "WebWatch", description = "Website monitoring definitions and crawl history endpoints")
public class WebsiteController {

    private final WebsiteService websiteService;

    public WebsiteController(WebsiteService websiteService) {
        this.websiteService = websiteService;
    }

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            summary = "List active monitored websites",
            description = "Returns all non-deleted websites (including paused ones) with their latest crawl history ordered by created_at DESC."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Active websites retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = WebsiteSummaryResponse.class))
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Unexpected internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    public ResponseEntity<List<WebsiteSummaryResponse>> getActiveWebsites() {
        return ResponseEntity.ok(websiteService.getActiveWebsites());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            summary = "Add a website monitor",
            description = "Creates a new active monitored website with a unique label and valid HTTP/HTTPS URL."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Website created successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation error or duplicate active label",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> createWebsite(@Valid @RequestBody CreateWebsiteRequest request) {
        return ResponseEntity.ok(websiteService.createWebsite(request));
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            summary = "Update website details",
            description = "Updates the label and URL of an active monitored website."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Website updated successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation error, duplicate active label, or invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> updateWebsite(
            @Parameter(description = "Target website UUID") @PathVariable UUID id,
            @Valid @RequestBody UpdateWebsiteRequest request
    ) {
        return ResponseEntity.ok(websiteService.updateWebsite(id, request));
    }

    @PatchMapping(path = "/{id}/pause", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Pause website monitoring", description = "Sets is_paused to true for an active website.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Website paused successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> pauseWebsite(
            @Parameter(description = "Target website UUID") @PathVariable UUID id
    ) {
        return ResponseEntity.ok(websiteService.pauseWebsite(id));
    }

    @PatchMapping(path = "/{id}/resume", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Resume website monitoring", description = "Sets is_paused to false for an active website.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Website resumed successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> resumeWebsite(
            @Parameter(description = "Target website UUID") @PathVariable UUID id
    ) {
        return ResponseEntity.ok(websiteService.resumeWebsite(id));
    }

    @DeleteMapping(path = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Delete a website", description = "Soft-deletes an active website by setting deleted_at.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Website soft-deleted successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> deleteWebsite(
            @Parameter(description = "Target website UUID") @PathVariable UUID id
    ) {
        return ResponseEntity.ok(websiteService.deleteWebsite(id));
    }

    @PostMapping(
            path = "/{id}/crawl",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    @Operation(
            summary = "Record crawl history",
            description = "Inserts a new crawl_history record for an active website with a valid crawl_status."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Crawl history recorded successfully",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation error, unsupported crawl status, or invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> recordCrawl(
            @Parameter(description = "Target website UUID") @PathVariable UUID id,
            @Valid @RequestBody RecordCrawlRequest request
    ) {
        return ResponseEntity.ok(websiteService.recordCrawl(id, request));
    }

    @PatchMapping(path = "/{id}/seen", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            summary = "Mark website crawl history as seen",
            description = "Updates seen_at for all unseen crawl_history records of an active website."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Crawl history marked as seen",
                    content = @Content(schema = @Schema(implementation = OperationStateResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid UUID",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Website not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ResponseEntity<OperationStateResponse> markAsSeen(
            @Parameter(description = "Target website UUID") @PathVariable UUID id
    ) {
        return ResponseEntity.ok(websiteService.markAsSeen(id));
    }
}
