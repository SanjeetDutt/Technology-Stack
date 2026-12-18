package com.superapp.webwatch;

import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import com.superapp.webwatch.service.WebsiteService;
import jakarta.persistence.EntityManagerFactory;
import java.nio.ByteBuffer;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Testcontainers(disabledWithoutDocker = true)
@SpringBootTest(
        properties = {
                "spring.cloud.config.enabled=false",
                "spring.config.import=",
                "eureka.client.enabled=false",
                "spring.jpa.hibernate.ddl-auto=validate",
                "spring.jpa.properties.hibernate.generate_statistics=true",
                "spring.flyway.enabled=true",
                "spring.flyway.validate-on-migrate=true",
                "spring.flyway.clean-disabled=true",
                "superapp.webwatch.max-results=1000",
                "superapp.webwatch.openapi.title=WebWatch Service API",
                "superapp.webwatch.openapi.version=v1",
                "superapp.webwatch.openapi.description=WebWatch",
                "superapp.webwatch.openapi.server-url=/"
        }
)
@AutoConfigureMockMvc
class WebWatchIntegrationTest {

    @Container
    static final MySQLContainer<?> MYSQL = new MySQLContainer<>(DockerImageName.parse("mysql:8.4"))
            .withDatabaseName("webwatch");

    @Autowired
    private WebsiteService websiteService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    @Autowired
    private MockMvc mockMvc;

    @DynamicPropertySource
    static void configureDatasource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
        registry.add("spring.datasource.username", MYSQL::getUsername);
        registry.add("spring.datasource.password", MYSQL::getPassword);
    }

    @BeforeEach
    void cleanTables() {
        jdbcTemplate.execute("DELETE FROM crawl_history");
        jdbcTemplate.execute("DELETE FROM website");
    }

    @Test
    void shouldExecuteFlywaySingleQueryWithCreatedAtDescAndTieBreaking() {
        UUID olderId = UUID.fromString("00000000-0000-0000-0000-000000000001");
        UUID newerPausedId = UUID.fromString("00000000-0000-0000-0000-000000000002");
        UUID deletedId = UUID.fromString("00000000-0000-0000-0000-000000000003");

        Instant t1 = Instant.parse("2026-12-10T10:00:00Z");
        Instant t2 = Instant.parse("2026-12-11T10:00:00Z");
        Instant t3 = Instant.parse("2026-12-12T10:00:00Z");

        insertWebsite(olderId, "Older Site", "https://older.example/", t1, false, null);
        insertWebsite(newerPausedId, "Newer Paused", "https://paused.example/", t2, true, null);
        insertWebsite(deletedId, "Deleted Site", "https://deleted.example/", t3, false, t3);

        Instant sameRunAt = Instant.parse("2026-12-12T12:00:00Z");
        UUID lowerCrawlId = UUID.fromString("00000000-0000-0000-0000-000000000010");
        UUID higherCrawlId = UUID.fromString("00000000-0000-0000-0000-000000000020");

        insertCrawlHistory(lowerCrawlId, olderId, sameRunAt, null, "NO_CHANGES");
        insertCrawlHistory(higherCrawlId, olderId, sameRunAt, sameRunAt, "CHANGE_DETECTED");

        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.clear();

        List<WebsiteSummaryResponse> results = websiteService.getActiveWebsites();

        assertThat(statistics.getPrepareStatementCount()).isEqualTo(1L);
        assertThat(results).hasSize(2);

        // Ordered strictly by created_at DESC (newerPausedId before olderId)
        assertThat(results.get(0).id()).isEqualTo(newerPausedId);
        assertThat(results.get(0).isPaused()).isTrue();
        assertThat(results.get(0).lastRun()).isNull();
        assertThat(results.get(0).status()).isNull();

        // Tie-breaking on identical run_at picks higherCrawlId (run_at DESC, id DESC)
        assertThat(results.get(1).id()).isEqualTo(olderId);
        assertThat(results.get(1).status()).isEqualTo("CHANGE_DETECTED");
        assertThat(results.get(1).lastSeen()).isEqualTo(sameRunAt);
    }

    @Test
    void shouldAllowDuplicateLabelWhenPreviousRecordIsSoftDeleted() {
        Instant now = Instant.parse("2026-12-12T00:00:00Z");
        UUID deletedId = UUID.randomUUID();
        UUID activeId = UUID.randomUUID();
        insertWebsite(deletedId, "Reusable Label", "https://one.example/", now, false, now);
        insertWebsite(activeId, "Reusable Label", "https://two.example/", now.plusSeconds(60), false, null);

        List<WebsiteSummaryResponse> results = websiteService.getActiveWebsites();
        assertThat(results).hasSize(1);
        assertThat(results.get(0).id()).isEqualTo(activeId);
        assertThat(results.get(0).label()).isEqualTo("Reusable Label");
    }

    @Test
    void shouldSupportFullWebsiteLifecycleAndCrawlEndpoints() throws Exception {
        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google India\",\"URL\":\"https://www.google.co.in\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        // Duplicate active label rejected with 400
        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google India\",\"URL\":\"https://www.google.com\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("DUPLICATE_WEBSITE_LABEL"));

        UUID websiteId = websiteService.getActiveWebsites().get(0).id();

        mockMvc.perform(put("/api/v1/web-watch/{id}", websiteId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google IN\",\"URL\":\"https://google.co.in/\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/pause", websiteId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/resume", websiteId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(post("/api/v1/web-watch/{id}/crawl", websiteId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CHANGE_DETECTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(patch("/api/v1/web-watch/{id}/seen", websiteId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(get("/api/v1/web-watch"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].label").value("Google IN"))
                .andExpect(jsonPath("$[0].URL").value("https://google.co.in/"))
                .andExpect(jsonPath("$[0].isPaused").value(false))
                .andExpect(jsonPath("$[0].status").value("CHANGE_DETECTED"))
                .andExpect(jsonPath("$[0].lastSeen").isNotEmpty());

        mockMvc.perform(delete("/api/v1/web-watch/{id}", websiteId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));

        mockMvc.perform(get("/api/v1/web-watch"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        // Soft-deleted ID now returns 404
        mockMvc.perform(patch("/api/v1/web-watch/{id}/pause", websiteId))
                .andExpect(status().isNotFound());

        // Soft-deleted label can be reused
        mockMvc.perform(post("/api/v1/web-watch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"label\":\"Google IN\",\"URL\":\"https://google.co.in/\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value(true));
    }

    @Test
    void shouldGenerateValidOpenApiJsonDocument() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("WebWatch Service API"))
                .andExpect(jsonPath("$.paths['/api/v1/web-watch'].get").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch'].post").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}'].put").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}'].delete").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}/pause'].patch").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}/resume'].patch").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}/crawl'].post").exists())
                .andExpect(jsonPath("$.paths['/api/v1/web-watch/{id}/seen'].patch").exists());
    }

    private void insertWebsite(
            UUID id,
            String label,
            String url,
            Instant createdAt,
            boolean isPaused,
            Instant deletedAt
    ) {
        jdbcTemplate.update(
                "INSERT INTO website (id, label, URL, created_at, is_paused, deleted_at) VALUES (?, ?, ?, ?, ?, ?)",
                toBytes(id),
                label,
                url,
                Timestamp.from(createdAt),
                isPaused,
                deletedAt == null ? null : Timestamp.from(deletedAt)
        );
    }

    private void insertCrawlHistory(
            UUID id,
            UUID websiteId,
            Instant runAt,
            Instant seenAt,
            String status
    ) {
        jdbcTemplate.update(
                "INSERT INTO crawl_history (id, website_id, run_at, seen_at, status) VALUES (?, ?, ?, ?, ?)",
                toBytes(id),
                toBytes(websiteId),
                Timestamp.from(runAt),
                seenAt == null ? null : Timestamp.from(seenAt),
                status
        );
    }

    private byte[] toBytes(UUID uuid) {
        ByteBuffer buffer = ByteBuffer.wrap(new byte[16]);
        buffer.putLong(uuid.getMostSignificantBits());
        buffer.putLong(uuid.getLeastSignificantBits());
        return buffer.array();
    }
}
