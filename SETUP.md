# BidNavigater セットアップガイド

## 1. データベーステーブルの作成

### Supabaseでテーブルを作成

1. Supabaseのダッシュボードにログイン
2. SQL Editorを開く
3. `sql/create_all_tables.sql` の内容をコピー&ペースト
4. 実行ボタンをクリック

```sql
-- sql/create_all_tables.sql の内容を実行
```

### 作成されるテーブル一覧

- `taxonomy_data` - 分類データ
- `taxonomy_uploads` - 分類データアップロード履歴
- `algolia_indexing_jobs` - Algoliaインデックスジョブ
- `routine_work_runs` - ルーティンワーク実行履歴
- `user_routine_results` - ユーザールーティンワーク結果
- `routine_work_uploads` - ルーティンワークアップロード履歴
- `search_result_uploads` - 検索結果アップロード履歴
- `agents` - 代理店情報
- `contracts` - 契約情報
- `invitation_tokens` - 招待トークン
- `policy_versions` - ポリシーバージョン

## 2. 環境変数の設定

### .env.local ファイルの作成

プロジェクトルートに `.env.local` ファイルを作成し、以下の内容を設定してください：

```bash
# Supabase設定
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Algolia設定
NEXT_PUBLIC_ALGOLIA_APP_ID=your_algolia_app_id
NEXT_PUBLIC_ALGOLIA_SEARCH_KEY=your_algolia_search_key
ALGOLIA_ADMIN_KEY=your_algolia_admin_key
NEXT_PUBLIC_ALGOLIA_INDEX=your_algolia_index_name

# Stripe設定（決済機能用）
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Google Drive設定（ルーティンワーク用）
GOOGLE_DRIVE_PROJECT_ID=your_google_project_id
GOOGLE_DRIVE_PRIVATE_KEY_ID=your_private_key_id
GOOGLE_DRIVE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_DRIVE_CLIENT_EMAIL=your_service_account@your-project.iam.gserviceaccount.com
GOOGLE_DRIVE_CLIENT_ID=your_google_drive_client_id
GOOGLE_DRIVE_FOLDER_ID=your_google_drive_folder_id

# メール設定
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=noreply@yourdomain.com

# アプリケーション設定
NEXT_PUBLIC_APP_URL=http://localhost:3001
ADMIN_SECRET_KEY=your_secure_admin_secret_key
NEXT_PUBLIC_ADMIN_SECRET_KEY=your_secure_admin_secret_key
JWT_SECRET=your_secure_jwt_secret_key

# ルーティンワーク設定
ROUTINE_WORK_SECRET=your_secure_routine_work_secret_key
```

### 各環境変数の取得方法

#### Supabase設定
1. Supabaseダッシュボード → Settings → API
2. `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
3. `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

#### Algolia設定
1. Algoliaダッシュボード → API Keys
2. `Application ID` → `NEXT_PUBLIC_ALGOLIA_APP_ID`
3. `Search-Only API Key` → `NEXT_PUBLIC_ALGOLIA_SEARCH_KEY`
4. `Admin API Key` → `ALGOLIA_ADMIN_KEY`
5. インデックス名 → `NEXT_PUBLIC_ALGOLIA_INDEX`

#### Stripe設定（決済機能用）
1. Stripeダッシュボード → Developers → API keys
2. `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. `Secret key` → `STRIPE_SECRET_KEY`
4. Webhooks → エンドポイント作成 → `Signing secret` → `STRIPE_WEBHOOK_SECRET`

#### Google Drive設定（ルーティンワーク用）
1. Google Cloud Console → プロジェクト作成
2. Google Drive API を有効化
3. サービスアカウント作成
4. サービスアカウントキーをダウンロード
5. 各値を設定

#### メール設定
1. Gmailの場合：アプリパスワードを生成
2. その他のSMTPサーバーの場合は適切な設定を使用

## 3. 初期データの設定

### 分類データのアップロード
1. 管理画面にアクセス: `http://localhost:3001/admin/taxonomy/upload`
2. 分類CSVファイルをアップロード
3. データベースに保存完了を確認

### Algoliaインデックスの設定
1. 管理画面にアクセス: `http://localhost:3001/admin/algolia/indexing`
2. 入札案件CSVファイルをアップロード
3. Algoliaにインデックス完了を確認

## 4. 動作確認

### 主要機能のテスト
1. **ユーザー認証**: `http://localhost:3001/auth`
2. **検索機能**: `http://localhost:3001/search`
3. **プロフィールウィザード**: `http://localhost:3001/profile-wizard`
4. **キーワード管理**: `http://localhost:3001/settings/keywords`
5. **管理画面**: `http://localhost:3001/admin`

### ルーティンワークのテスト
```bash
curl -X POST http://localhost:3001/api/routine-work \
  -H "Authorization: Bearer YOUR_ROUTINE_WORK_SECRET"
```

## 5. トラブルシューティング

### よくある問題

#### データベース接続エラー
- SupabaseのURLとキーが正しいか確認
- テーブルが作成されているか確認

#### Algolia検索エラー
- AlgoliaのAPIキーが正しいか確認
- インデックスが作成されているか確認

#### メール送信エラー
- SMTP設定が正しいか確認
- アプリパスワードが設定されているか確認

#### Google Drive連携エラー
- サービスアカウントの権限が正しいか確認
- フォルダIDが正しいか確認

## 6. 本番環境へのデプロイ

### Vercelでのデプロイ
1. GitHubにリポジトリをプッシュ
2. Vercelでプロジェクトをインポート
3. 環境変数を設定
4. デプロイ実行

### 環境変数の本番設定
- `NEXT_PUBLIC_APP_URL` を本番URLに変更
- 本番用のAPIキーに変更
- セキュリティキーを強力なものに変更

## 7. セキュリティ設定

### 重要な注意事項
- 本番環境では強力なパスワードを使用
- APIキーは定期的にローテーション
- 不要な権限は削除
- ログの監視を設定

---

## サポート

問題が発生した場合は、以下を確認してください：
1. 環境変数が正しく設定されているか
2. データベーステーブルが作成されているか
3. 外部サービスのAPIキーが有効か
4. ネットワーク接続が正常か
