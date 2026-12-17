package com.superapp.webwatch.repository;

import java.sql.Timestamp;

/**
 * Spring Data projection for single-query retrieval of active websites and their latest crawl.
 */
public interface WebsiteLatestCrawlProjection {

    String getId();

    String getLabel();

    String getUrl();

    Boolean getIsPaused();

    Timestamp getLastRun();

    Timestamp getLastSeen();

    String getStatus();
}
