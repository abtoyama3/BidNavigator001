-- キーワードヒット率テーブルの作成
CREATE TABLE IF NOT EXISTS keyword_hit_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  keyword TEXT NOT NULL,
  hit_count INTEGER DEFAULT 0,
  search_count INTEGER DEFAULT 0,
  hit_rate DECIMAL(5,4) DEFAULT 0.0000, -- 0.0000 から 1.0000 の範囲
  last_search_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, keyword)
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_user_id ON keyword_hit_rates(user_id);
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_keyword ON keyword_hit_rates(keyword);
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_hit_rate ON keyword_hit_rates(hit_rate DESC);
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_last_search_date ON keyword_hit_rates(last_search_date DESC);

-- RLS（Row Level Security）の設定
ALTER TABLE keyword_hit_rates ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分のキーワードヒット率のみアクセス可能
CREATE POLICY "Users can view their own keyword hit rates" ON keyword_hit_rates
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own keyword hit rates" ON keyword_hit_rates
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own keyword hit rates" ON keyword_hit_rates
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own keyword hit rates" ON keyword_hit_rates
  FOR DELETE USING (auth.uid() = user_id);

-- ヒット率を自動計算する関数
CREATE OR REPLACE FUNCTION update_keyword_hit_rate()
RETURNS TRIGGER AS $$
BEGIN
  -- ヒット率を計算（search_countが0の場合は0）
  NEW.hit_rate = CASE 
    WHEN NEW.search_count = 0 THEN 0.0000
    ELSE ROUND((NEW.hit_count::DECIMAL / NEW.search_count::DECIMAL)::DECIMAL, 4)
  END;
  
  -- updated_atを更新
  NEW.updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- トリガーの作成
CREATE TRIGGER trigger_update_keyword_hit_rate
  BEFORE INSERT OR UPDATE ON keyword_hit_rates
  FOR EACH ROW
  EXECUTE FUNCTION update_keyword_hit_rate();
