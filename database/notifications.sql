-- 通知システム用のテーブル
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'contract_created', 'contract_updated', 'payment_received', etc.
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  priority VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  metadata JSONB, -- 追加のデータを格納
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_agent_id ON notifications(agent_id);
CREATE INDEX IF NOT EXISTS idx_notifications_contract_id ON notifications(contract_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- RLS（Row Level Security）の設定
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分の通知のみアクセス可能
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT
  USING (user_id = auth.uid()::uuid);

-- 代理店は自分の代理店に関連する通知のみアクセス可能
CREATE POLICY "Agents can view their notifications" ON notifications
  FOR SELECT
  USING (
    agent_id IN (
      SELECT id FROM agents WHERE agent_code IN (
        SELECT agent_code FROM users WHERE id = auth.uid()::uuid
      )
    )
  );

-- システムが通知を作成可能
CREATE POLICY "System can create notifications" ON notifications
  FOR INSERT
  WITH CHECK (true);

-- ユーザーが自分の通知を更新可能（既読状態など）
CREATE POLICY "Users can update their notifications" ON notifications
  FOR UPDATE
  USING (user_id = auth.uid()::uuid)
  WITH CHECK (user_id = auth.uid()::uuid);

-- 通知の自動更新用トリガー
CREATE OR REPLACE FUNCTION update_notifications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_notifications_updated_at
  BEFORE UPDATE ON notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_notifications_updated_at();

-- 通知のサンプルデータ（テスト用）
INSERT INTO notifications (user_id, agent_id, type, title, message, priority) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'contract_created', '新規契約が作成されました', '新しい契約が正常に作成されました。詳細をご確認ください。', 'high'),
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'contract_created', '新規契約が作成されました', '新しい契約が正常に作成されました。詳細をご確認ください。', 'high')
ON CONFLICT DO NOTHING;
