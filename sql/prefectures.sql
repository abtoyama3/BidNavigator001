-- 都道府県テーブルの作成
CREATE TABLE IF NOT EXISTS prefectures (
  id SERIAL PRIMARY KEY,
  name VARCHAR(10) NOT NULL UNIQUE,
  region VARCHAR(10) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_prefectures_name ON prefectures(name);
CREATE INDEX IF NOT EXISTS idx_prefectures_region ON prefectures(region);

-- コメントの追加
COMMENT ON TABLE prefectures IS '都道府県マスタテーブル';
COMMENT ON COLUMN prefectures.id IS '都道府県ID';
COMMENT ON COLUMN prefectures.name IS '都道府県名';
COMMENT ON COLUMN prefectures.region IS '地方名';
COMMENT ON COLUMN prefectures.created_at IS '作成日時';
COMMENT ON COLUMN prefectures.updated_at IS '更新日時';