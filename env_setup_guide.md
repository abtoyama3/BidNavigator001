# 契約情報移行テスト用環境変数設定

## 必要な環境変数

`.env.local`ファイルに以下の環境変数を追加してください：

```env
# JWT設定（招待トークン用）
JWT_SECRET=your_jwt_secret_key_for_development

# Supabase設定
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# アプリケーション設定
NEXT_PUBLIC_APP_URL=http://localhost:3001
ADMIN_SECRET_KEY=your_admin_secret_key
```

## データベース設定

1. SupabaseのSQLエディタで`database_update.sql`の内容を実行
2. テーブル構造を確認：
   - `contracts`テーブルに`customer_username`と`customer_password`カラムが追加されているか
   - インデックスが作成されているか

## テスト用データの準備

### 1. 代理店データの作成
```sql
INSERT INTO agents (id, name, email, company_name, commission_rate, status) 
VALUES ('agent_123', 'テスト代理店', 'agent@test.com', 'テスト代理店株式会社', 20.00, 'active');
```

### 2. テスト用契約データの作成
```sql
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
  'test-contract-123',
  'agent_123',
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
);
```

### 3. 招待トークンの作成
```sql
INSERT INTO invitation_tokens (
  contract_id,
  token,
  expires_at
) VALUES (
  'test-contract-123',
  'test_token_123',
  NOW() + INTERVAL '7 days'
);
```
