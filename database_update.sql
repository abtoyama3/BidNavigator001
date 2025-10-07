-- 契約テーブルにアカウント情報のカラムを追加
ALTER TABLE contracts 
ADD COLUMN customer_username VARCHAR(255),
ADD COLUMN customer_password VARCHAR(255);

-- コメントを追加
COMMENT ON COLUMN contracts.customer_username IS '代理店が設定したユーザー名';
COMMENT ON COLUMN contracts.customer_password IS '代理店が設定したパスワード（暗号化推奨）';

-- インデックスを追加（必要に応じて）
CREATE INDEX IF NOT EXISTS idx_contracts_customer_username ON contracts(customer_username);
