---
name: space-verify
description: Use this skill after implementing or modifying UI/data code to run deterministic static checks, boundary validation, and Playwright 4-pattern responsive/theme/host-CSS visual verification.
---

# Step 3: 決定論的検証（静的ゲート＋4パターン表示検証）

## 目的

実装が `DESIGN.md`・`AGENTS.md`・`SPEC.md` の完了条件を満たしていることを、スクリプトによる自動ゲートとスクリーンショット確認の両面で検証します。

## 手順

1. 静的ゲートを一括実行する。
   ```bash
   npm run verify:static
   ```
   以下すべてがエラー 0 件で通過することを確認する。
   - `design:lint`（`DESIGN.md` のスキーマ・参照・WCAG コントラスト検査）
   - `design:check`（`src/styles/tokens.generated.css` の同期確認）
   - `typecheck`（`tsc --noEmit`）
   - `lint`（ESLint ＋ UI→`localStorage`/`repository.mock` 直接依存禁止）
   - `verify:boundaries`（データ層境界・禁止スタイル・スキル同期の検査）
   - `build`（Vite 本番ビルド）
2. 自動表示・操作検証を実行する。
   ```bash
   npm run verify:ui
   ```
   以下が自動検証され、`artifacts/verify/` にスクリーンショットが出力される。
   - `375px` × Light / Dark（横スクロール 0、タップ領域 `44px` 以上、ボタン 2 行折り返し無し）
   - `1280px` × Light / Dark（中央寄せ・余白バランス）
   - `Loading` / `Empty` / `Error` 状態および `WidgetView`
   - Muse ホスト CSS 干渉シミュレータ有効時（`?hostCss=on`）のレイアウト維持
   - 追加・編集・削除・リロード永続化の基本操作、およびコンソールエラー 0 件
3. Playwright を実行できない環境（ブラウザ未導入など）では、`npm run dev` の起動コマンドと `DevHarness` を使った 4 パターン＋3 状態＋`WidgetView` の手動確認チェックリストをユーザーへ明示する。
4. `artifacts/verify/` に生成された主要スクリーンショットを確認し、日本語の改行・コントラスト・余白の違和感が残っていれば修正して再実行する。

## 完了条件

- `npm run verify` が終了コード 0 で完了していること（または未対応環境で `verify:static` 通過＋手動確認手順を提示済みであること）。
- 完了後、Muse へ移植する場合は `space-handoff` スキルへ進む。
