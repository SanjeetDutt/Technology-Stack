package com.superapp.webwatch.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * JPA entity recording a single crawl execution for a monitored website.
 */
@Entity
@Table(name = "crawl_history")
public class CrawlHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, columnDefinition = "BINARY(16)")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "website_id", nullable = false)
    private Website website;

    @Column(name = "run_at", nullable = false)
    private Instant runAt;

    @Column(name = "seen_at")
    private Instant seenAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "status", referencedColumnName = "status", nullable = false)
    private CrawlStatus status;

    protected CrawlHistory() {
        // Required by JPA
    }

    public CrawlHistory(Website website, Instant runAt, Instant seenAt, CrawlStatus status) {
        this.website = website;
        this.runAt = runAt;
        this.seenAt = seenAt;
        this.status = status;
    }

    public UUID getId() {
        return id;
    }

    public Website getWebsite() {
        return website;
    }

    public Instant getRunAt() {
        return runAt;
    }

    public Instant getSeenAt() {
        return seenAt;
    }

    public CrawlStatus getStatus() {
        return status;
    }
}
