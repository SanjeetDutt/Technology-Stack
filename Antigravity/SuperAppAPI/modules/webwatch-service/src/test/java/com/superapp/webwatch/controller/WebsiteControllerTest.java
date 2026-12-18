package com.superapp.webwatch.controller;

import com.superapp.webwatch.config.ClockConfig;
import com.superapp.webwatch.dto.CreateWebsiteRequest;
import com.superapp.webwatch.dto.OperationStateResponse;
import com.superapp.webwatch.dto.RecordCrawlRequest;
import com.superapp.webwatch.dto.UpdateWebsiteRequest;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.exception.DuplicateWebsiteLabelException;
import com.superapp.webwatch.exception.GlobalExceptionHandler;
import com.superapp.webwatch.exception.InvalidCrawlStatusException;
import com.superapp.webwatch.exception.ResourceNotFoundException;
import com.superapp.webwatch.service.WebsiteService;
import io.micrometer.tracing.Tracer;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = WebsiteController.class,
        properties = {
                "spring.cloud.config.enabled=false",
                "spring.config.import="
        }
)
@Import({GlobalExceptionHandler.class, ClockConfig.class})
class WebsiteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WebsiteService websiteService;

    @MockitoBean
    private Tracer tracer;

    @Test
    void shouldReturnJsonWithExactUrlCasingNullHandlingAndUtcFormat() throws Exception {
        UUID websiteId = UUID.fromString("550e8400-e29b-41d4-a716-446655440000");
        WebsiteSummaryResponse item = new WebsiteSummaryResponse(
                websiteId,
                "Url label",
                "https://site.com/",
                false,
                Instant.parse("2026-12-12T00:00:00Z"),
                null,
                "CHANGE_DETECTED"
        );
        when(websiteService.getActiveWebsites()).thenReturn(List.of(item));

        mockMvc.perform(get("/api/v1/web-watch").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0].id").value(websiteId.toString()))
                .andExpect(jsonPath("$[0].label").value("Url label"))
                .andExpect(jsonPath("$[0].URL").value("https://site.com/"))
                .andExpect(jsonPath("$[0]", not(hasKey("url"))))
                .andExpect(jsonPath("$[0].isPaused").value(false))
                .andExpect(jsonPath("$[0].lastRun").value("2026-12-12T00:00:00Z"))
                .andExpect(jsonPath("$[0].lastSeen").value(nullValue()))
                .andExpect(jsonPath("$[0].status").value("CHANGE_DETECTED"));
    }

    @Test
    void shouldReturnEmptyArrayWhenNoActiveWebsitesExist() throws Exception {
        when(websiteService.getActiveWebsites()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/web-watch").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void shouldCreateWebsiteWithUppercaseOrLowercaseUrlField() throws Exception {
        when(websiteService.createWebsite(any(CreateWebsiteRequest.class)))
                .thenReturn(new OperationStateResponse(true));

        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google India\",\"URL\":\"https://www.google.co.in\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google Alias\",\"url\":\"https://www.google.co.in\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));
    }

    @Test
    void shouldReturn400WithFieldErrorsWhenCreatePayloadInvalid() throws Exception {
        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"\",\"URL\":\"not-a-valid-url\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errorCode").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors").isNotEmpty());
    }

    @Test
    void shouldReturn400WhenDuplicateLabelThrown() throws Exception {
        when(websiteService.createWebsite(any(CreateWebsiteRequest.class)))
                .thenThrow(new DuplicateWebsiteLabelException("A website with label 'Dup' already exists."));

        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Dup\",\"URL\":\"https://site.com/\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errorCode").value("DUPLICATE_WEBSITE_LABEL"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("label"));
    }

    @Test
    void shouldUpdatePauseResumeDeleteCrawlAndSeenSuccessfully() throws Exception {
        UUID id = UUID.fromString("550e8400-e29b-41d4-a716-446655440000");
        OperationStateResponse ok = new OperationStateResponse(true);

        when(websiteService.updateWebsite(eq(id), any(UpdateWebsiteRequest.class))).thenReturn(ok);
        when(websiteService.pauseWebsite(id)).thenReturn(ok);
        when(websiteService.resumeWebsite(id)).thenReturn(ok);
        when(websiteService.deleteWebsite(id)).thenReturn(ok);
        when(websiteService.recordCrawl(eq(id), any(RecordCrawlRequest.class))).thenReturn(ok);
        when(websiteService.markAsSeen(id)).thenReturn(ok);

        mockMvc.perform(put("/api/v1/web-watch/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Updated\",\"URL\":\"https://updated.example/\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/pause", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/resume", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(delete("/api/v1/web-watch/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(post("/api/v1/web-watch/{id}/crawl", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CHANGE_DETECTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/seen", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));
    }

    @Test
    void shouldReturn404WhenWebsiteNotFoundAnd400OnInvalidUuidOrStatus() throws Exception {
        UUID missingId = UUID.randomUUID();
        when(websiteService.pauseWebsite(missingId))
                .thenThrow(new ResourceNotFoundException("Website not found for id: " + missingId));
        when(websiteService.recordCrawl(eq(missingId), any(RecordCrawlRequest.class)))
                .thenThrow(new InvalidCrawlStatusException("Unsupported crawl status: BAD"));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/pause", missingId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.errorCode").value("RESOURCE_NOT_FOUND"));

        mockMvc.perform(patch("/api/v1/web-watch/not-a-uuid/pause"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errorCode").value("INVALID_PARAMETER"));

        mockMvc.perform(post("/api/v1/web-watch/{id}/crawl", missingId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"BAD\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errorCode").value("INVALID_CRAWL_STATUS"));
    }

    @Test
    void shouldReturnStructuredErrorEnvelopeOnMalformedJsonAndUnexpectedFailure() throws Exception {
        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{bad json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errorCode").value("MALFORMED_REQUEST_BODY"));

        when(websiteService.getActiveWebsites()).thenThrow(new IllegalStateException("Simulated DB timeout"));

        mockMvc.perform(get("/api/v1/web-watch").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.errorCode").value("INTERNAL_SERVER_ERROR"))
                .andExpect(jsonPath("$.message").value("An unexpected error occurred."))
                .andExpect(jsonPath("$.path").value("/api/v1/web-watch"))
                .andExpect(jsonPath("$.fieldErrors").isArray());
    }
}
