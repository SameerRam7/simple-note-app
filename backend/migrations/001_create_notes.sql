-- Migration: 001_create_notes.sql
-- Run this script in DBeaver or with psql to set up the notes table.

CREATE TABLE IF NOT EXISTS notes (
    id         BIGSERIAL PRIMARY KEY,
    title      VARCHAR(255) NOT NULL,
    content    TEXT         NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Optional: index for ordering by updated_at
CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes (updated_at DESC);
