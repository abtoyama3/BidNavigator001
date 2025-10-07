# 689 入札情報プラットフォーム

- [ ] Algolia レプリカ（`_biddate_desc/asc`）作成 & `customRanking` 設定
- [ ] `.env` の公開キー管理キーの権限分離（フロントは Search-Only Key）
- [ ] Supabase RLS（`saved_searches`/`alerts`）を `auth.uid()` 制約で有効化
- [ ] 重複キー: `(prefe, gove, number)` が NULL の場合の運用（number 無しデータは仮キー発行）
- [ ] バッチ監視: `batch_runs` / `batch_run_steps` に可観測性（所要時間件数）を記録
- [ ] 失敗レコードの隔離テーブル（将来: `tender_errors`）

## 付録A: カードUIのアクセシビリティ
- 色コントラスト 4.5:1 以上を確保
- Tab で主要リンクにフォーカス移動（カスタム tabIndex 禁止）
- タイトルリンクは `aria-label` で案件名+発注機関を読み上げ

## 付録B: インデックス上書きポリシー
- 全件上書きは毎日実施（実行前にスナップショット保存）
- 月次バッチはスナップショット保存後に上書き
- 増分同期は `updated_at > last_synced_at` 条件で抽出
