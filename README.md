# BidNavigater - 入札情報プラットフォーム

## 実装済み機能

### ✅ ユーザー認証システム
- Supabase Authを使用したユーザー登録・ログイン
- プロフィール管理（会社名、部署、得意分野など）
- RLS（Row Level Security）によるデータ保護

### ✅ 検索機能
- Algoliaを使用した高速検索
- 都道府県フィルタリング
- 検索結果のお気に入り機能
- 検索履歴の保存

### ✅ プロフィールウィザード
- 業種・分野・キーワードの階層選択
- NOTキーワードの設定
- 選択したキーワードのデータベース保存

### ✅ 決済システム
- Stripeを使用したサブスクリプション決済
- 月額・年額プラン対応
- Webhookによる決済状態の同期

### ✅ ルーティンワーク機能
- 日次での自動検索実行
- ユーザー別の検索結果生成
- Google Spreadsheetでの結果出力
- メール通知機能

### ✅ Algoliaインデックス管理
- CSVファイルからの入札案件データ登録
- バックグラウンドでのバッチ処理
- リアルタイム進捗表示
- エラーハンドリングとログ管理

## 未実装機能

- [ ] Algolia レプリカ（`_biddate_desc/asc`）作成 & `customRanking` 設定
- [ ] `.env` の公開キー管理キーの権限分離（フロントは Search-Only Key）
- [ ] Google Drive API連携（ルーティンワーク結果のアップロード）
- [ ] メール配信機能（検索結果の通知）
- [ ] 請求書作成機能（代理店経由の支払い対応）
- [ ] 重複キー: `(prefe, gove, number)` が NULL の場合の運用（number 無しデータは仮キー発行）
- [ ] バッチ監視: `batch_runs` / `batch_run_steps` に可観測性（所要時間件数）を記録
- [ ] 失敗レコードの隔離テーブル（将来: `tender_errors`）

## セットアップ手順

### 1. 環境変数の設定
`env.example`をコピーして`.env.local`を作成し、以下の値を設定してください：

```bash
cp env.example .env.local
```

必要な環境変数：
- `NEXT_PUBLIC_SUPABASE_URL`: SupabaseプロジェクトのURL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabaseの匿名キー
- `NEXT_PUBLIC_ALGOLIA_APP_ID`: AlgoliaアプリケーションID
- `NEXT_PUBLIC_ALGOLIA_SEARCH_KEY`: Algolia検索キー
- `NEXT_PUBLIC_ALGOLIA_INDEX`: Algoliaインデックス名
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe公開キー
- `STRIPE_SECRET_KEY`: Stripe秘密キー
- `STRIPE_WEBHOOK_SECRET`: Stripe Webhook秘密キー

### 2. データベースのセットアップ
Supabaseで`DDL.sql`を実行してテーブルを作成してください。

### 3. 依存関係のインストール
```bash
npm install
```

### 4. 開発サーバーの起動
```bash
npm run dev
```

## 付録A: カードUIのアクセシビリティ
- 色コントラスト 4.5:1 以上を確保
- Tab で主要リンクにフォーカス移動（カスタム tabIndex 禁止）
- タイトルリンクは `aria-label` で案件名+発注機関を読み上げ

## 付録B: インデックス上書きポリシー
- 全件上書きは毎日実施（実行前にスナップショット保存）
- 月次バッチはスナップショット保存後に上書き
- 増分同期は `updated_at > last_synced_at` 条件で抽出
