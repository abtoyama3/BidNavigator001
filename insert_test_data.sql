-- テスト用代理店データの挿入（有効なUUIDを使用）
INSERT INTO agents (id, name, email, company_name, commission_rate, status) 
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'テスト代理店', 'agent@test.com', 'テスト代理店株式会社', 20.00, 'active')
ON CONFLICT (id) DO NOTHING;

-- テスト用契約データの挿入（有効なUUIDを使用）
INSERT INTO contracts (
  id, 
  agent_id, 
  customer_email, 
  customer_name, 
  company_name, 
  contract_type, 
  plan_type, 
  base_price, 
  selling_price, 
  commission_rate, 
  commission_amount, 
  privacy_accepted, 
  terms_accepted, 
  status,
  customer_username,
  customer_password
) VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  '550e8400-e29b-41d4-a716-446655440000',
  'customer@test.com',
  'テスト顧客',
  'テスト株式会社',
  'web',
  'standard',
  40000,
  35000,
  20.00,
  7000,
  true,
  true,
  'pending',
  'testuser',
  'testpassword123'
) ON CONFLICT (id) DO NOTHING;

-- テスト用招待トークンの挿入
INSERT INTO invitation_tokens (
  contract_id,
  token,
  expires_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'test_token_123',
  NOW() + INTERVAL '7 days'
) ON CONFLICT DO NOTHING;

-- テスト用規約データの挿入
INSERT INTO policy_versions (
  policy_type,
  version,
  effective_date,
  content,
  is_active
) VALUES 
(
  'privacy_policy',
  '1.0',
  NOW(),
  'プライバシーポリシーの内容...',
  true
),
(
  'terms_of_service',
  '1.0',
  NOW(),
  '利用規約の内容...',
  true
) ON CONFLICT DO NOTHING;
codex