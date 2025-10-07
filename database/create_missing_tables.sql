-- 不足しているテーブルを作成するSQL

-- 1. keyword_hit_rates テーブル
CREATE TABLE IF NOT EXISTS public.keyword_hit_rates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    keyword VARCHAR(255) NOT NULL,
    hit_count INTEGER DEFAULT 0,
    search_count INTEGER DEFAULT 0,
    hit_rate DECIMAL(5,4) DEFAULT 0.0000,
    last_search_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, keyword)
);

-- 2. routine_work_runs テーブル
CREATE TABLE IF NOT EXISTS public.routine_work_runs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    run_id VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'running',
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    total_users INTEGER DEFAULT 0,
    processed_users INTEGER DEFAULT 0,
    failed_users INTEGER DEFAULT 0,
    total_keywords INTEGER DEFAULT 0,
    successful_keywords INTEGER DEFAULT 0,
    failed_keywords INTEGER DEFAULT 0,
    total_hits INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. agent_dashboard テーブル
CREATE TABLE IF NOT EXISTS public.agent_dashboard (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id UUID NOT NULL REFERENCES public.agents(id) ON DELETE CASCADE,
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    total_contracts INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0.00,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(agent_id)
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_user_id ON public.keyword_hit_rates(user_id);
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_keyword ON public.keyword_hit_rates(keyword);
CREATE INDEX IF NOT EXISTS idx_keyword_hit_rates_last_search_date ON public.keyword_hit_rates(last_search_date);

CREATE INDEX IF NOT EXISTS idx_routine_work_runs_run_id ON public.routine_work_runs(run_id);
CREATE INDEX IF NOT EXISTS idx_routine_work_runs_status ON public.routine_work_runs(status);
CREATE INDEX IF NOT EXISTS idx_routine_work_runs_start_time ON public.routine_work_runs(start_time);

CREATE INDEX IF NOT EXISTS idx_agent_dashboard_agent_id ON public.agent_dashboard(agent_id);

-- RLSポリシーの設定
ALTER TABLE public.keyword_hit_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_work_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_dashboard ENABLE ROW LEVEL SECURITY;

-- keyword_hit_rates のRLSポリシー
CREATE POLICY "Users can view their own keyword hit rates" ON public.keyword_hit_rates
    FOR SELECT USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can insert their own keyword hit rates" ON public.keyword_hit_rates
    FOR INSERT WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can update their own keyword hit rates" ON public.keyword_hit_rates
    FOR UPDATE USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- routine_work_runs のRLSポリシー（管理者のみ）
CREATE POLICY "Admin can view all routine work runs" ON public.routine_work_runs
    FOR SELECT USING (true);

CREATE POLICY "Admin can insert routine work runs" ON public.routine_work_runs
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can update routine work runs" ON public.routine_work_runs
    FOR UPDATE USING (true);

-- agent_dashboard のRLSポリシー
CREATE POLICY "Agents can view their own dashboard" ON public.agent_dashboard
    FOR SELECT USING (agent_id::text = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Agents can insert their own dashboard" ON public.agent_dashboard
    FOR INSERT WITH CHECK (agent_id::text = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Agents can update their own dashboard" ON public.agent_dashboard
    FOR UPDATE USING (agent_id::text = current_setting('request.jwt.claims', true)::json->>'sub');