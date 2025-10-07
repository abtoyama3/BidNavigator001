# BidNavigater システム機能・パス一覧

## 📋 システム概要
BidNavigaterは、自治体向け入札案件検索システムです。AIキーワード分析、分類データ管理、エージェント管理などの機能を提供します。

---

## 🏠 **メインページ**

| パス | 機能 | 説明 |
|------|------|------|
| `/` | ホームページ | メインページ |
| `/about` | 会社概要 | システムの概要説明 |
| `/contact` | お問い合わせ | お問い合わせフォーム |
| `/privacy` | プライバシーポリシー | プライバシーポリシー |
| `/terms` | 利用規約 | 利用規約 |

---

## 🔐 **認証・ユーザー管理**

| パス | 機能 | 説明 |
|------|------|------|
| `/auth` | ログイン | ユーザーログイン |
| `/signup` | 新規登録 | ユーザー新規登録 |
| `/profile` | プロフィール | ユーザープロフィール管理 |
| `/profile-wizard` | プロフィールウィザード | AIキーワード分析・選択 |

### API エンドポイント
- `POST /api/consent` - 同意取得
- `POST /api/consent/revoke` - 同意撤回
- `POST /api/customer/register` - 顧客登録
- `GET /api/user` - ユーザー情報取得

---

## 🔍 **検索・分析機能**

| パス | 機能 | 説明 |
|------|------|------|
| `/search` | 検索ページ | 入札案件検索 |
| `/dashboard` | ダッシュボード | メインダッシュボード |
| `/favorites` | お気に入り | お気に入り案件管理 |
| `/test-algolia` | Algoliaテスト | Algolia検索テスト |

### API エンドポイント
- `POST /api/ai-keyword-suggestion` - AIキーワード提案
- `POST /api/send-search-results` - 検索結果送信
- `GET /api/taxonomy` - 分類データ取得
- `GET /api/taxonomy-wizard` - ウィザード用分類データ

---

## ⚙️ **設定・管理**

| パス | 機能 | 説明 |
|------|------|------|
| `/settings` | 設定 | ユーザー設定 |
| `/settings/keywords` | キーワード設定 | キーワード管理 |
| `/settings/email` | メール設定 | メール通知設定 |

### API エンドポイント
- `GET /api/user/keywords` - ユーザーキーワード取得
- `POST /api/email-settings` - メール設定更新

---

## 💰 **決済・契約管理**

| パス | 機能 | 説明 |
|------|------|------|
| `/payment` | 決済ページ | 決済処理 |
| `/payment/success` | 決済完了 | 決済成功ページ |
| `/payment/cancel` | 決済キャンセル | 決済キャンセルページ |

### API エンドポイント
- `POST /api/create-checkout-session` - 決済セッション作成
- `POST /api/webhooks/stripe` - Stripe Webhook
- `GET /api/contracts/[contractId]` - 契約詳細取得
- `POST /api/agent/contracts` - エージェント契約作成

---

## 👥 **エージェント機能**

| パス | 機能 | 説明 |
|------|------|------|
| `/agent/dashboard` | エージェントダッシュボード | エージェント用ダッシュボード |
| `/agent/contracts/new` | 新規契約 | 新規契約作成 |

### API エンドポイント
- `GET /api/agent/dashboard` - エージェントダッシュボードデータ
- `POST /api/agent/contracts` - 契約作成

---

## 🛠️ **管理者機能**

| パス | 機能 | 説明 |
|------|------|------|
| `/admin` | 管理画面 | 管理者ダッシュボード |
| `/admin/users` | ユーザー管理 | ユーザー一覧・管理 |
| `/admin/agents` | エージェント管理 | エージェント管理 |
| `/admin/agents/register` | エージェント登録 | 新規エージェント登録 |
| `/admin/invoices` | 請求書管理 | 請求書一覧・管理 |
| `/admin/algolia` | Algolia管理 | Algolia設定管理 |
| `/admin/algolia/indexing` | インデックス管理 | データインデックス管理 |
| `/admin/taxonomy/upload` | 分類データアップロード | 分類データのアップロード |

### API エンドポイント
- `GET /api/admin/users` - ユーザー一覧取得
- `POST /api/admin/users/export` - ユーザーエクスポート
- `GET /api/admin/agents` - エージェント一覧取得
- `POST /api/admin/agents` - エージェント作成
- `PUT /api/admin/agents/[agentId]` - エージェント更新
- `DELETE /api/admin/agents/[agentId]` - エージェント削除
- `GET /api/admin/invoices` - 請求書一覧取得
- `GET /api/admin/invoices/[id]/pdf` - 請求書PDF生成
- `POST /api/admin/invoices/[id]/send` - 請求書送信
- `POST /api/admin/register-user` - ユーザー登録
- `GET /api/admin/algolia/indexing` - インデックス状況取得
- `POST /api/admin/algolia/indexing` - インデックス実行
- `GET /api/admin/algolia/indexing/[jobId]/status` - インデックス状況確認

---

## 🗂️ **分類データ管理**

| パス | 機能 | 説明 |
|------|------|------|
| `/admin/taxonomy/upload` | 分類データアップロード | CSVファイルアップロード |

### API エンドポイント
- `POST /api/admin/taxonomy/upload` - 分類データアップロード
- `GET /api/admin/taxonomy/upload/[jobId]/status` - アップロード状況確認
- `GET /api/taxonomy` - 分類データ取得
- `GET /api/taxonomy-wizard` - ウィザード用分類データ
- `POST /api/add-construction-consultant-data` - 建設コンサルタントデータ追加

---

## 🔧 **デバッグ・テスト機能**

### API エンドポイント
- `GET /api/debug-upload` - アップロードデバッグ
- `GET /api/taxonomy-detailed` - 分類データ詳細
- `GET /api/taxonomy-structure` - 分類データ構造
- `GET /api/taxonomy-analysis` - 分類データ分析
- `GET /api/check-tables` - テーブル確認
- `GET /api/setup-database` - データベース設定
- `GET /api/test-supabase-connection` - Supabase接続テスト
- `GET /api/check-prefecture-data` - 都道府県データ確認
- `GET /api/check-hokkaido-data` - 北海道データ確認
- `GET /api/check-tokyo-data` - 東京データ確認
- `GET /api/check-prefecture-values` - 都道府県値確認
- `GET /api/check-prefecture-distribution` - 都道府県分布確認
- `GET /api/check-current-settings` - 現在の設定確認
- `GET /api/check-algolia-settings` - Algolia設定確認
- `GET /api/check-facets` - ファセット確認
- `GET /api/check-index-settings` - インデックス設定確認
- `GET /api/debug-algolia` - Algoliaデバッグ
- `GET /api/debug-algolia-query` - Algoliaクエリデバッグ
- `GET /api/debug-prefecture-data` - 都道府県データデバッグ
- `GET /api/debug-prefecture-filter` - 都道府県フィルターデバッグ
- `GET /api/debug-search-query` - 検索クエリデバッグ
- `GET /api/debug-search-syntax` - 検索構文デバッグ
- `GET /api/test-algolia-simple` - Algolia簡単テスト
- `GET /api/test-correct-syntax` - 正しい構文テスト
- `GET /api/test-different-filters` - 異なるフィルターテスト
- `GET /api/test-facet-prefecture` - ファセット都道府県テスト
- `GET /api/test-facet-search` - ファセット検索テスト
- `GET /api/test-final-or-search` - 最終OR検索テスト
- `GET /api/test-or-search` - OR検索テスト
- `GET /api/test-prefecture-filter` - 都道府県フィルターテスト
- `GET /api/test-prf-gov-filter` - 都道府県政府フィルターテスト
- `GET /api/test-prefe-text-filter` - 都道府県テキストフィルターテスト
- `GET /api/test-working-filter` - 動作フィルターテスト
- `GET /api/simple-test` - 簡単テスト
- `GET /api/basic-test` - 基本テスト
- `GET /api/create-test-data` - テストデータ作成
- `GET /api/analyze-data-structure` - データ構造分析
- `GET /api/setup-prefectures-table` - 都道府県テーブル設定
- `GET /api/create-prefectures-table` - 都道府県テーブル作成
- `GET /api/prefectures` - 都道府県データ取得
- `GET /api/fix-algolia-settings` - Algolia設定修正
- `GET /api/fix-prefecture-facet` - 都道府県ファセット修正
- `GET /api/fix-index-settings` - インデックス設定修正
- `GET /api/update-algolia-settings` - Algolia設定更新
- `GET /api/algolia-setup` - Algolia設定
- `GET /api/routine-work` - ルーチンワーク

---

## 📧 **メール・通知機能**

| パス | 機能 | 説明 |
|------|------|------|
| `/preview/email` | メールプレビュー | メールテンプレートプレビュー |

### API エンドポイント
- `POST /api/email-settings` - メール設定更新

---

## 🎯 **主要機能の特徴**

### 1. **AIキーワード分析**
- 企業情報から自治体向けキーワードを自動生成
- 分類データベースとの連携
- フォールバック機能付き

### 2. **分類データ管理**
- CSVファイルアップロード
- 階層構造データ管理
- バッチ処理対応

### 3. **検索機能**
- Algolia検索エンジン連携
- ファセット検索対応
- 都道府県フィルタリング

### 4. **エージェント管理**
- エージェント登録・管理
- 契約管理
- ダッシュボード機能

### 5. **決済機能**
- Stripe決済連携
- サブスクリプション管理
- Webhook対応

---

## 🔧 **技術スタック**

- **フロントエンド**: Next.js 15, React, TypeScript
- **スタイリング**: Tailwind CSS
- **データベース**: Supabase (PostgreSQL)
- **検索エンジン**: Algolia
- **決済**: Stripe
- **認証**: Supabase Auth
- **デプロイ**: Vercel

---

## 📝 **注意事項**

- フリープランでは一部機能が制限される可能性があります
- 大量データのアップロード時はSupabaseプランのアップグレードが必要です
- デバッグ用APIは本番環境では無効化することを推奨します

---

*最終更新: 2025年9月29日*

