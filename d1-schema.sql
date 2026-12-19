-- D1 SQLite Schema for Evinous Intelligence Runs
CREATE TABLE IF NOT EXISTS intelligence_runs (
  id TEXT PRIMARY KEY,
  run_name TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  card_count INTEGER NOT NULL DEFAULT 0,
  categories TEXT NOT NULL DEFAULT '[]', -- JSON stringified array of category strings
  cards TEXT NOT NULL DEFAULT '[]',      -- JSON stringified array of IntelligenceCard objects
  source_filename TEXT,
  notes TEXT,
  labels TEXT NOT NULL DEFAULT '[]'      -- JSON stringified array of run label strings
);

CREATE INDEX IF NOT EXISTS idx_runs_uploaded_at ON intelligence_runs(uploaded_at DESC);

-- Migration for databases created before labels existed:
-- ALTER TABLE intelligence_runs ADD COLUMN labels TEXT NOT NULL DEFAULT '[]';
