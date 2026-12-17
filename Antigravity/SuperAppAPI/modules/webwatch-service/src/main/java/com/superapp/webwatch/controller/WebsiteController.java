package com.superapp.webwatch.controller;

import com.superapp.webwatch.dto.ErrorResponse;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.service.WebsiteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Thin REST controller exposing WebWatch website monitoring endpoints.
 */
@RestController
@RequestMapping("/api/v1/web-watch")
@Tag(name = "WebWatch", description = "Website monitoring definitions and latest crawl status")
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
}
