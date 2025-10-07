-- 代理店契約システムのデータベーススキーマ

-- 代理店テーブル
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  company_name VARCHAR(255) NOT NULL,
  commission_rate DECIMAL(5,2) DEFAULT 20.00, -- 手数料率（%）
  status VARCHAR(20) DEFAULT 'active', -- active, suspended, inactive
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 契約テーブル
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  customer_email VARCHAR(255) NOT NULL,
  customer_name VARCHAR(255),
  company_name VARCHAR(255),
  contract_type VARCHAR(20) NOT NULL, -- phone, email, web
  plan_type VARCHAR(20) NOT NULL DEFAULT 'standard', -- standard
  base_price DECIMAL(10,2) NOT NULL DEFAULT 40000, -- 基本価格（4万円）
  selling_price DECIMAL(10,2) NOT NULL, -- 販売価格（値引き後）
  commission_rate DECIMAL(5,2) NOT NULL, -- 代理店の手数料率（%）
  commission_amount DECIMAL(10,2) NOT NULL, -- 手数料額
  status VARCHAR(20) DEFAULT 'pending', -- pending, active, suspended, cancelled
  privacy_accepted BOOLEAN DEFAULT FALSE,
  terms_accepted BOOLEAN DEFAULT FALSE,
  contract_date TIMESTAMP WITH TIME ZONE,
  invitation_sent_at TIMESTAMP WITH TIME ZONE,
  customer_registered_at TIMESTAMP WITH TIME ZONE,
  customer_username VARCHAR(255), -- 代理店が設定したユーザー名
  customer_password VARCHAR(255), -- 代理店が設定したパスワード（暗号化推奨）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 招待トークンテーブル
CREATE TABLE invitation_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 支払い履歴テーブル
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  selling_price DECIMAL(10,2) NOT NULL, -- 販売価格
  commission_amount DECIMAL(10,2) NOT NULL, -- 手数料額
  net_amount DECIMAL(10,2) NOT NULL, -- 純収益（手数料差し引き後）
  payment_method VARCHAR(50) NOT NULL, -- credit_card, bank_transfer, etc.
  payment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed, refunded
  stripe_payment_intent_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 同意履歴テーブル
CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  consent_type VARCHAR(50) NOT NULL, -- privacy_policy, terms_of_service
  version VARCHAR(20) NOT NULL, -- 同意した規約のバージョン
  ip_address INET,
  user_agent TEXT,
  consented_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  revoked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 規約バージョン管理テーブル
CREATE TABLE policy_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_type VARCHAR(50) NOT NULL, -- privacy_policy, terms_of_service
  version VARCHAR(20) NOT NULL,
  effective_date TIMESTAMP WITH TIME ZONE NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 代理店ダッシュボード用ビュー
CREATE VIEW agent_dashboard AS
SELECT 
  a.id as agent_id,
  a.name as agent_name,
  a.company_name,
  COUNT(c.id) as total_contracts,
  COUNT(CASE WHEN c.status = 'active' THEN 1 END) as active_contracts,
  COUNT(CASE WHEN c.status = 'pending' THEN 1 END) as pending_contracts,
  SUM(CASE WHEN c.status = 'active' THEN c.selling_price ELSE 0 END) as monthly_revenue,
  SUM(CASE WHEN c.status = 'active' THEN c.commission_amount ELSE 0 END) as monthly_commission,
  AVG(c.commission_rate) as avg_commission_rate
FROM agents a
LEFT JOIN contracts c ON a.id = c.agent_id
GROUP BY a.id, a.name, a.company_name;

-- インデックス
CREATE INDEX idx_contracts_agent_id ON contracts(agent_id);
CREATE INDEX idx_contracts_customer_email ON contracts(customer_email);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_invitation_tokens_token ON invitation_tokens(token);
CREATE INDEX idx_invitation_tokens_expires_at ON invitation_tokens(expires_at);
CREATE INDEX idx_payments_contract_id ON payments(contract_id);
CREATE INDEX idx_payments_agent_id ON payments(agent_id);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);
CREATE INDEX idx_consent_records_user_id ON consent_records(user_id);
CREATE INDEX idx_consent_records_contract_id ON consent_records(contract_id);
CREATE INDEX idx_consent_records_consent_type ON consent_records(consent_type);
CREATE INDEX idx_policy_versions_policy_type ON policy_versions(policy_type);
CREATE INDEX idx_policy_versions_is_active ON policy_versions(is_active);

-- トリガー（更新日時の自動更新）
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON agents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
