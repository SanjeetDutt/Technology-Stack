package com.superapp.webwatch.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lookup entity representing allowed crawl outcome statuses.
 */
@Entity
@Table(name = "crawl_status")
@Getter
@Setter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class CrawlStatus {

    private static final int STATUS_MAX_LENGTH = 255;

    @Id
    @Column(name = "status", nullable = false, length = STATUS_MAX_LENGTH)
    private String status;
}
