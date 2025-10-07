-- ヒット率計算を平均ヒット数に変更するSQL

-- 1. 既存データを平均ヒット数に変換
UPDATE keyword_hit_rates 
SET hit_rate = CASE 
  WHEN search_count = 0 THEN 0.0000
  ELSE ROUND((hit_count::DECIMAL / search_count::DECIMAL)::DECIMAL, 2)
END,
updated_at = NOW();

-- 2. トリガー関数を平均ヒット数計算に更新
CREATE OR REPLACE FUNCTION update_keyword_hit_rate()
RETURNS TRIGGER AS $$
BEGIN
  -- 平均ヒット数を計算（search_countが0の場合は0）
  NEW.hit_rate = CASE 
    WHEN NEW.search_count = 0 THEN 0.0000
    ELSE ROUND((NEW.hit_count::DECIMAL / NEW.search_count::DECIMAL)::DECIMAL, 2)
  END;
  
  -- updated_atを更新
  NEW.updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. 結果確認用クエリ
SELECT 
  keyword,
  hit_count,
  search_count,
  hit_rate as average_hits_per_search,
  ROUND(hit_rate::DECIMAL, 2) as rounded_average
FROM keyword_hit_rates 
WHERE user_id = 'test-user-id' AND search_count > 0
ORDER BY hit_rate DESC
LIMIT 10;
