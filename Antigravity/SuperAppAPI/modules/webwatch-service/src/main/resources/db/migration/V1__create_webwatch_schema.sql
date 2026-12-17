CREATE TABLE IF NOT EXISTS crawl_status (
    status VARCHAR(255) NOT NULL,
    CONSTRAINT pk_crawl_status PRIMARY KEY (status)
);

CREATE TABLE IF NOT EXISTS website (
    id BINARY(16) NOT NULL,
    label VARCHAR(255) NOT NULL,
    URL VARCHAR(2048) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    is_paused BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_website PRIMARY KEY (id),
    CONSTRAINT uq_website_label UNIQUE (label)
);

CREATE INDEX idx_website_deleted_created ON website (deleted_at, created_at DESC);

CREATE TABLE IF NOT EXISTS crawl_history (
    id BINARY(16) NOT NULL,
    website_id BINARY(16) NOT NULL,
    run_at TIMESTAMP(6) NOT NULL,
    seen_at TIMESTAMP(6) NULL,
    status VARCHAR(255) NOT NULL,
    CONSTRAINT pk_crawl_history PRIMARY KEY (id),
    CONSTRAINT fk_crawl_history_website_id_Website FOREIGN KEY (website_id) REFERENCES website (id),
    CONSTRAINT fk_crawl_history_crawl_status_status FOREIGN KEY (status) REFERENCES crawl_status (status)
);

CREATE INDEX idx_crawl_history_website_run_id ON crawl_history (website_id, run_at DESC, id DESC);
