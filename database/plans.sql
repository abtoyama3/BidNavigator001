-- プランテーブルの作成
CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  plan_name VARCHAR(255) NOT NULL,
  service_code VARCHAR(100) NOT NULL,
  selling_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_plans_agent_id ON plans(agent_id);
CREATE INDEX IF NOT EXISTS idx_plans_service_code ON plans(service_code);

-- RLS（Row Level Security）の設定
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- 代理店は自分のプランのみアクセス可能
CREATE POLICY "Agents can manage their own plans" ON plans
  FOR ALL USING (agent_id = auth.jwt() ->> 'agent_id');
