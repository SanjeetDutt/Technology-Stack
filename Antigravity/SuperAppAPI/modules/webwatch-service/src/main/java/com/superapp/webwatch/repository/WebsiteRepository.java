package com.superapp.webwatch.repository;

import com.superapp.webwatch.model.Website;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Spring Data JPA repository for {@link Website} definitions.
 */
public interface WebsiteRepository extends JpaRepository<Website, UUID> {

    @Query(
            value = """
                    WITH ranked_crawls AS (
                        SELECT ch.website_id,
                               ch.run_at,
                               ch.seen_at,
                               ch.status,
                               ROW_NUMBER() OVER (
                                   PARTITION BY ch.website_id
                                   ORDER BY ch.run_at DESC, ch.id DESC
                               ) AS row_num
                        FROM crawl_history ch
                    )
                    SELECT BIN_TO_UUID(w.id) AS id,
                           w.label AS label,
                           w.URL AS url,
                           w.is_paused AS isPaused,
                           rc.run_at AS lastRun,
                           rc.seen_at AS lastSeen,
                           rc.status AS status
                    FROM website w
                    LEFT JOIN ranked_crawls rc
                           ON rc.website_id = w.id AND rc.row_num = 1
                    WHERE w.deleted_at IS NULL
                    ORDER BY w.created_at DESC
                    LIMIT :maxResults
                    """,
            nativeQuery = true
    )
    List<WebsiteLatestCrawlProjection> findActiveWebsitesWithLatestCrawl(@Param("maxResults") int maxResults);

    Optional<Website> findByIdAndDeletedAtIsNull(UUID id);

    boolean existsByLabelAndDeletedAtIsNull(String label);

    boolean existsByLabelAndIdNotAndDeletedAtIsNull(String label, UUID id);
}
