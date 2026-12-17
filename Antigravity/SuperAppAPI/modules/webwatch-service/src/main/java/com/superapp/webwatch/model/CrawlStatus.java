package com.superapp.webwatch.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Lookup entity representing allowed crawl outcome statuses.
 */
@Entity
@Table(name = "crawl_status")
public class CrawlStatus {

    private static final int STATUS_MAX_LENGTH = 255;

    @Id
    @Column(name = "status", nullable = false, length = STATUS_MAX_LENGTH)
    private String status;

    protected CrawlStatus() {
        // Required by JPA
    }

    public CrawlStatus(String status) {
        this.status = status;
    }

    public String getStatus() {
        return status;
    }
}
