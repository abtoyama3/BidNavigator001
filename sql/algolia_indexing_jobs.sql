-- Algoliaインデックスジョブ管理テーブル
CREATE TABLE IF NOT EXISTS algolia_indexing_jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id VARCHAR(255) UNIQUE NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  total_records INTEGER NOT NULL DEFAULT 0,
  processed_records INTEGER NOT NULL DEFAULT 0,
  progress INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  error_message TEXT,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_algolia_indexing_jobs_job_id ON algolia_indexing_jobs(job_id);
CREATE INDEX IF NOT EXISTS idx_algolia_indexing_jobs_status ON algolia_indexing_jobs(status);
CREATE INDEX IF NOT EXISTS idx_algolia_indexing_jobs_started_at ON algolia_indexing_jobs(started_at);

-- 更新日時の自動更新
CREATE OR REPLACE FUNCTION update_algolia_indexing_jobs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_algolia_indexing_jobs_updated_at
  BEFORE UPDATE ON algolia_indexing_jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_algolia_indexing_jobs_updated_at();
