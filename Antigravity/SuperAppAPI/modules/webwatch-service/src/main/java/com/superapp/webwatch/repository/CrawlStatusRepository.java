package com.superapp.webwatch.repository;

import com.superapp.webwatch.model.CrawlStatus;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Spring Data JPA repository for {@link CrawlStatus} lookup values.
 */
public interface CrawlStatusRepository extends JpaRepository<CrawlStatus, String> {
}
