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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
    void shouldEnforceTableLevelUniqueLabelConstraint() {
        Instant now = Instant.parse("2026-12-12T00:00:00Z");
        insertWebsite(UUID.randomUUID(), "Unique Label", "https://one.example/", now, false, now);

        assertThatThrownBy(() ->
                insertWebsite(UUID.randomUUID(), "Unique Label", "https://two.example/", now, false, null))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void shouldGenerateValidOpenApiJsonDocument() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("WebWatch Service API"))
                .andExpect(jsonPath("$.paths['/api/v1/web-watch'].get").exists());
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
