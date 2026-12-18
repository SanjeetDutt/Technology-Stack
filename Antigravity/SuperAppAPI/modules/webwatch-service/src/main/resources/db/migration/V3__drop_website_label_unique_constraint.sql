ALTER TABLE website
    DROP INDEX uq_website_label;

CREATE INDEX idx_website_label_deleted ON website (label, deleted_at);
