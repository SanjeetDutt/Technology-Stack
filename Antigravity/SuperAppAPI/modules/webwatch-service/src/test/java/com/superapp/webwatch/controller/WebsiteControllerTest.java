package com.superapp.webwatch.controller;

import com.superapp.webwatch.config.ClockConfig;
import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.exception.GlobalExceptionHandler;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
    void shouldReturnStructuredErrorEnvelopeOnUnexpectedFailure() throws Exception {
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
