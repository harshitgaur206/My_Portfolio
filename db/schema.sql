-- Portfolio contact form submissions table (Neon / PostgreSQL)
-- api/contact.ts also runs this CREATE TABLE / ALTER TABLE automatically on first submission.

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40),
  category VARCHAR(100) NOT NULL DEFAULT 'General Inquiry',
  preferred_time VARCHAR(120),
  message TEXT NOT NULL,
  ip_hash VARCHAR(64),
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  ack_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS ip_hash VARCHAR(64);
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS ack_sent BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON contact_messages (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_email_created_at
  ON contact_messages (LOWER(email), created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created_at
  ON contact_messages (ip_hash, created_at DESC);
