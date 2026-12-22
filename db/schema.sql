-- Portfolio contact form submissions table (Neon / PostgreSQL)
-- api/contact.ts also runs this CREATE TABLE IF NOT EXISTS automatically on first submission.

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40),
  category VARCHAR(100) NOT NULL DEFAULT 'General Inquiry',
  preferred_time VARCHAR(120),
  message TEXT NOT NULL,
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON contact_messages (created_at DESC);
