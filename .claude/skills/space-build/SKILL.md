---
name: space-build
description: Use this skill after SPEC.md is marked `status: ready` to propose the responsive 375px/1280px layout plan, obtain user approval, and implement the Muse Spaces mini-app under src/ following DESIGN.md and AGENTS.md.
---

# Step 1–2: 画面構成合意と雛形実装

## 前提チェック

1. `SPEC.md` を読み込み、フロントマターが `status: ready` かつプレースホルダが残っていないことを確認する。
   - 未確定のままなら実装へ進まず、`space-spec` スキルへ戻ること。
2. `DESIGN.md` と `AGENTS.md` を読み込み、色・角丸・日本語タイポグラフィ・禁止事項・データ層境界を確認する。

## Step 1: 画面構成案の提示（承認ゲート）

1. `src/` を編集する前に、以下を簡潔に提示してユーザーの承認を得る。
   - スマホ幅（`375px`）の 1 カラム構成とタップ導線
   - PC 幅（`1280px`）の中央寄せグリッド構成
   - `WidgetView.tsx` の表示要素（1〜2 指標）
   - `src/types.ts` と `SpaceRepository` メソッドの最終構成
2. 参考スクリーンショットが添付されている場合は、配色・余白感・角丸・極細ボーダー・文字サイズ比のみを参照し、画面構成は `SPEC.md` に合わせる。
3. 曖昧な点があればこの時点で質問し、承認を得てから Step 2 へ進む。

## Step 2: 実装手順

1. `DESIGN.md` を更新した場合は必ず `npm run design:export` を実行する（`src/styles/tokens.generated.css` は手編集しない）。
2. `src/types.ts` を `SPEC.md` のデータモデルに合わせて更新する。
3. `src/data/repository.ts` の `SpaceRepository` 契約と、`src/data/repository.mock.ts` の非同期実装を更新する。
   - `localStorage` の `try/catch` インメモリフォールバック、`setMockDebugState`（`normal` / `loading` / `empty` / `error`）、`resetMockItems` を維持すること。
   - 自然な日本語ダミーデータ（短いタイトルと長いタイトルを混在させた 4〜5 件）を用意する。
4. `src/data/useSpaceData.ts` に TanStack Query フックを実装し、mutation 完了時に `invalidateQueries` が走るようにする。
5. `src/components/MainView.tsx` と `src/components/WidgetView.tsx`（必要なら `src/components/` 直下にフラットな補助コンポーネント）を実装する。
   - 色指定は `src/styles/tokens.css` の `--muse-*` セマンティック変数を使い、Light / Dark 自動切替を保つ。
   - すべての操作要素は最小 `44px × 44px` とし、ボタン文言は 2〜6 文字の短い日本語で 2 行折り返しを防ぐ。
   - 意図的に `44px` 未満の要素（ヒートマップセル等）を置く場合のみ `data-compact-target="true"` とインラインサイズを指定する。
   - `MainView.tsx` に Loading（スケルトン）・Empty・Error の 3 状態すべてを必ず組み込む。
   - `SPEC.md` にない機能（設定画面・アプリ内テーマ切替・通知アイコン等）を勝手に足さない。
6. 実装後は `space-verify` スキルへ進む。
