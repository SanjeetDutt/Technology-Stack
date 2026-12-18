package com.superapp.webwatch.repository;

import com.superapp.webwatch.model.CrawlHistory;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Spring Data JPA repository for {@link CrawlHistory} records.
 */
public interface CrawlHistoryRepository extends JpaRepository<CrawlHistory, UUID> {

    @Modifying
    @Query("UPDATE CrawlHistory ch SET ch.seenAt = :seenAt WHERE ch.website.id = :websiteId AND ch.seenAt IS NULL")
    int markUnseenAsSeen(@Param("websiteId") UUID websiteId, @Param("seenAt") Instant seenAt);
}
