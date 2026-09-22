-- SQL schema for Supabase table
-- Run this in your Supabase SQL Editor if you want to connect cloud sync

CREATE TABLE IF NOT EXISTS intelligence_runs (
  id TEXT PRIMARY KEY,
  run_name TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  card_count INTEGER NOT NULL DEFAULT 0,
  categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  cards JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_filename TEXT,
  notes TEXT
);

-- Enable Row Level Security (RLS) or allow anonymous read/write for testing
ALTER TABLE intelligence_runs ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow anonymous read" ON intelligence_runs
  FOR SELECT USING (true);

-- Allow public insert/update access
CREATE POLICY "Allow anonymous insert and update" ON intelligence_runs
  FOR ALL USING (true);
