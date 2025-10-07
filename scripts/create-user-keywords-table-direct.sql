-- user_keywordsテーブルを直接作成するSQLスクリプト
-- SupabaseダッシュボードのSQL Editorで実行してください

-- テーブルを作成
CREATE TABLE IF NOT EXISTS public.user_keywords (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT NOT NULL,
    keywords TEXT[] DEFAULT '{}',
    not_keywords TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックスを作成
CREATE INDEX IF NOT EXISTS idx_user_keywords_user_id ON public.user_keywords(user_id);
CREATE INDEX IF NOT EXISTS idx_user_keywords_created_at ON public.user_keywords(created_at);

-- RLS (Row Level Security) を有効化
ALTER TABLE public.user_keywords ENABLE ROW LEVEL SECURITY;

-- ポリシーを作成（全ユーザーが読み書き可能）
CREATE POLICY "Enable all access for user_keywords" ON public.user_keywords
    FOR ALL USING (true);

-- 更新日時を自動更新するトリガー関数を作成
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- トリガーを作成
CREATE TRIGGER update_user_keywords_updated_at 
    BEFORE UPDATE ON public.user_keywords 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- テーブル作成完了の確認
SELECT 'user_keywordsテーブルが正常に作成されました' as status;

