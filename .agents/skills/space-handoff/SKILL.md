---
name: space-handoff
description: Use this skill after verification passes to generate the Muse Spaces Phase B handoff prompt and source manifest (`handoff/MUSE_HANDOFF.md`) for porting from local mock storage to `spaces-sdk`.
---

# Step 4: Muse Spaces（Phase B）ハンドオフ生成

## 目的

ローカルで検証済みのソースコード一式を、UI 崩れなく Meta Muse の Spaces（`spaces-sdk`）へ引き継ぐための移植プロンプトとファイル一覧を生成します。

## 手順

1. 事前に静的ゲートが通っていることを確認する。
   ```bash
   npm run verify:static
   ```
2. ハンドオフ生成スクリプトを実行する。
   ```bash
   npm run handoff
   ```
   これにより `handoff/MUSE_HANDOFF.md` が生成される（`prompts/muse-handoff.template.md` へ `SPEC.md` のアプリ名・外部連携要件、`src/types.ts`、`src/data/repository.ts`、移植対象ファイル一覧を自動埋め込み）。
3. ユーザーへ以下を明確に案内して引き渡す。
   - **Muse に渡すプロンプト:** `handoff/MUSE_HANDOFF.md` の内容
   - **Muse に渡す対象ファイル:** `DESIGN.md`、`SPEC.md`、`src/App.tsx`、`src/types.ts`、`src/styles/*`、`src/data/*`、`src/components/*`
   - **Muse に渡さないファイル:** `src/dev/DevHarness.tsx`、`src/main.tsx`、`scripts/`、`artifacts/`、`handoff/`
4. 移植後に Muse 側でホスト CSS 干渉や表示崩れが出た場合は、JSX や `DESIGN.md` トークンを触らず `.space-app-root` 配下のスコープ付き CSS で調整する旨を添える。

## 完了条件

- `handoff/MUSE_HANDOFF.md` が最新ソースと同期して生成されていること。
- ユーザーがそのまま Muse へ依頼できる状態になっていること。
