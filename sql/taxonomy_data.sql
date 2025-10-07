-- 分類データ管理テーブル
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

-- 分類データアップロード履歴テーブル
CREATE TABLE IF NOT EXISTS taxonomy_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  total_records INTEGER NOT NULL DEFAULT 0,
  processed_records INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  error_message TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_taxonomy_uploads_status ON taxonomy_uploads(status);
CREATE INDEX IF NOT EXISTS idx_taxonomy_uploads_uploaded_at ON taxonomy_uploads(uploaded_at);
