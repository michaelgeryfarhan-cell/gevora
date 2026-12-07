-- Add database-backed throttling for admin login attempts.
-- Run once on the existing portofolioweb database before deploying the login update.
USE portofolioweb;

CREATE TABLE IF NOT EXISTS login_rate_limits (
  key_hash CHAR(64) NOT NULL PRIMARY KEY,
  attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  window_started_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_login_rate_updated_at (updated_at),
  INDEX idx_login_rate_window_started_at (window_started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
