-- BidNavigater システム用データベーステーブル作成スクリプト
-- 実行前に既存のテーブルがあるか確認してください

-- ============================================
-- 1. 分類データ管理テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS taxonomy_data (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_type VARCHAR(50) NOT NULL, -- 'industry', 'field', 'keyword', 'not_keyword'
  category_name VARCHAR(255) NOT NULL, -- 大分類名
  subcategory_name VARCHAR(255) NOT NULL, -- 業種名
  field_name VARCHAR(255) NOT NULL, -- 分野名
  keyword_value TEXT, -- キーワード値
  not_keyword_value TEXT, -- NOTキーワード値
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_taxonomy_data_category_type ON taxonomy_data(category_type);
CREATE INDEX IF NOT EXISTS idx_taxonomy_data_category_name ON taxonomy_data(category_name);
CREATE INDEX IF NOT EXISTS idx_taxonomy_data_subcategory_name ON taxonomy_data(subcategory_name);
CREATE INDEX IF NOT EXISTS idx_taxonomy_data_field_name ON taxonomy_data(field_name);

-- 更新日時の自動更新
CREATE OR REPLACE FUNCTION update_taxonomy_data_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_taxonomy_data_updated_at
  BEFORE UPDATE ON taxonomy_data
  FOR EACH ROW
  EXECUTE FUNCTION update_taxonomy_data_updated_at();

-- ============================================
-- 2. 分類データアップロード履歴テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS taxonomy_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  total_records INTEGER NOT NULL DEFAULT 0,
  processed_records INTEGER NOT NULL DEFAULT 0,
  progress INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  error_message TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_taxonomy_uploads_status ON taxonomy_uploads(status);
CREATE INDEX IF NOT EXISTS idx_taxonomy_uploads_uploaded_at ON taxonomy_uploads(uploaded_at);

-- ============================================
-- 3. Algoliaインデックスジョブ管理テーブル
-- ============================================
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

-- ============================================
-- 4. ルーティンワーク実行履歴テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS routine_work_runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  run_date DATE NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'running',
  total_users INTEGER NOT NULL DEFAULT 0,
  processed_users INTEGER NOT NULL DEFAULT 0,
  failed_users INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_routine_work_runs_run_date ON routine_work_runs(run_date);
CREATE INDEX IF NOT EXISTS idx_routine_work_runs_status ON routine_work_runs(status);

-- ============================================
-- 5. ユーザールーティンワーク結果テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS user_routine_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  run_id UUID NOT NULL REFERENCES routine_work_runs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  search_results_count INTEGER NOT NULL DEFAULT 0,
  excel_file_path TEXT,
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_user_routine_results_run_id ON user_routine_results(run_id);
CREATE INDEX IF NOT EXISTS idx_user_routine_results_user_id ON user_routine_results(user_id);

-- ============================================
-- 6. ルーティンワークアップロード履歴テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS routine_work_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_id VARCHAR(255),
  web_view_link TEXT,
  search_query TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  user_email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_routine_work_uploads_user_email ON routine_work_uploads(user_email);
CREATE INDEX IF NOT EXISTS idx_routine_work_uploads_created_at ON routine_work_uploads(created_at);

-- ============================================
-- 7. 検索結果アップロード履歴テーブル
-- ============================================
CREATE TABLE IF NOT EXISTS search_result_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_id VARCHAR(255),
  web_view_link TEXT,
  search_query TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  user_email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_search_result_uploads_user_email ON search_result_uploads(user_email);
CREATE INDEX IF NOT EXISTS idx_search_result_uploads_created_at ON search_result_uploads(created_at);

-- ============================================
-- 8. 代理店テーブル（既存の場合はスキップ）
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255),
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50),
  address TEXT,
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  notes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_agents_email ON agents(email);
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status);

-- 更新日時の自動更新
CREATE OR REPLACE FUNCTION update_agents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_agents_updated_at();

-- ============================================
-- 9. 契約テーブル（既存の場合はスキップ）
-- ============================================
CREATE TABLE IF NOT EXISTS contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  customer_email VARCHAR(255) NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255),
  contract_type VARCHAR(50) NOT NULL,
  plan_type VARCHAR(50) NOT NULL,
  selling_price INTEGER NOT NULL,
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  privacy_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_contracts_agent_id ON contracts(agent_id);
CREATE INDEX IF NOT EXISTS idx_contracts_customer_email ON contracts(customer_email);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);

-- 更新日時の自動更新
CREATE OR REPLACE FUNCTION update_contracts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_contracts_updated_at();

-- ============================================
-- 10. 招待トークンテーブル（既存の場合はスキップ）
-- ============================================
CREATE TABLE IF NOT EXISTS invitation_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_token ON invitation_tokens(token);
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_contract_id ON invitation_tokens(contract_id);
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_expires_at ON invitation_tokens(expires_at);

-- ============================================
-- 11. ポリシーバージョンテーブル（既存の場合はスキップ）
-- ============================================
CREATE TABLE IF NOT EXISTS policy_versions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  version VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'privacy' or 'terms'
  content TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_policy_versions_type ON policy_versions(type);
CREATE INDEX IF NOT EXISTS idx_policy_versions_is_active ON policy_versions(is_active);

-- ============================================
-- 完了メッセージ
-- ============================================
DO $$
BEGIN
  RAISE NOTICE 'BidNavigater データベーステーブルの作成が完了しました！';
  RAISE NOTICE '作成されたテーブル:';
  RAISE NOTICE '- taxonomy_data (分類データ)';
  RAISE NOTICE '- taxonomy_uploads (分類データアップロード履歴)';
  RAISE NOTICE '- algolia_indexing_jobs (Algoliaインデックスジョブ)';
  RAISE NOTICE '- routine_work_runs (ルーティンワーク実行履歴)';
  RAISE NOTICE '- user_routine_results (ユーザールーティンワーク結果)';
  RAISE NOTICE '- routine_work_uploads (ルーティンワークアップロード履歴)';
  RAISE NOTICE '- search_result_uploads (検索結果アップロード履歴)';
  RAISE NOTICE '- agents (代理店)';
  RAISE NOTICE '- contracts (契約)';
  RAISE NOTICE '- invitation_tokens (招待トークン)';
  RAISE NOTICE '- policy_versions (ポリシーバージョン)';
END $$;
