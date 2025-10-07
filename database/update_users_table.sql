-- ユーザーテーブルにagent_codeフィールドを追加
-- 代理店から招待されたユーザーを特定するため

-- agent_codeカラムを追加（代理店コード、NULL許可）
ALTER TABLE users ADD COLUMN IF NOT EXISTS agent_code VARCHAR(50);

-- agent_codeにインデックスを追加（検索性能向上）
CREATE INDEX IF NOT EXISTS idx_users_agent_code ON users(agent_code);

-- 外部キー制約のコメント（agentsテーブルとの関連付け）
-- 注意: agentsテーブルが存在する場合のみ有効
-- ALTER TABLE users ADD CONSTRAINT fk_users_agent_code 
--   FOREIGN KEY (agent_code) REFERENCES agents(agent_code) ON DELETE SET NULL;

-- 既存のユーザーに対してagent_codeを設定する場合のサンプル
-- UPDATE users SET agent_code = 'AGENT001' WHERE id = 'some-user-id';

-- 代理店コードによる検索用のビュー（オプション）
CREATE OR REPLACE VIEW agent_users AS
SELECT 
  u.id,
  u.email,
  u.username,
  u.agent_code,
  a.name as agent_name,
  a.company_name as agent_company,
  u.created_at,
  u.updated_at
FROM users u
LEFT JOIN agents a ON u.agent_code = a.agent_code;

-- RLSポリシーの更新（代理店が自分のユーザーのみアクセス可能）
-- 注意: 既存のRLSポリシーと競合する可能性があります
-- 必要に応じて既存のポリシーを調整してください

-- 代理店が自分のユーザーデータのみアクセス可能
CREATE POLICY "Agents can view their own users" ON users
  FOR SELECT
  USING (
    agent_code IS NOT NULL AND 
    agent_code IN (
      SELECT agent_code FROM agents WHERE id = auth.uid()::uuid
    )
  );

-- 代理店が自分のユーザーを更新可能
CREATE POLICY "Agents can update their own users" ON users
  FOR UPDATE
  USING (
    agent_code IS NOT NULL AND 
    agent_code IN (
      SELECT agent_code FROM agents WHERE id = auth.uid()::uuid
    )
  );
