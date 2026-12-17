package com.superapp.webwatch.repository;

import com.superapp.webwatch.model.CrawlHistory;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Spring Data JPA repository for {@link CrawlHistory} records.
 */
public interface CrawlHistoryRepository extends JpaRepository<CrawlHistory, UUID> {
}
