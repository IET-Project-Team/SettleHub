-- Apply once to a backed-up Phase 2A MySQL schema before production startup.
ALTER TABLE users
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN session_version BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN provider_review VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN verification_hash VARCHAR(64) UNIQUE,
    ADD COLUMN verification_expires DATETIME(6),
    ADD COLUMN reset_hash VARCHAR(64) UNIQUE,
    ADD COLUMN reset_expires DATETIME(6),
    ADD COLUMN admin_code_hash VARCHAR(64),
    ADD COLUMN admin_code_expires DATETIME(6);
