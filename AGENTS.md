# AGENTS.md — Muse Spaces アプリ開発・移植エージェント規約

このリポジトリは **任意のコーディング能力の高いエージェント／ハーネスを使ってローカル環境で UI 雛形を作成・検証し、ソース一式＋移植プロンプトを Meta Muse（`spaces-sdk`）へ渡して移植・ビルドする** ための決定論的 UI ワークベンチです。

エージェントは作業開始前に必ず以下のファイル役割と停止ルールを確認し、本ファイルの規約を厳守してください。

| ファイル / ディレクトリ | 役割 | 編集タイミング |
| :--- | :--- | :--- |
| `DESIGN.md` | 見た目・配色（Light/Dark）・日本語タイポグラフィ・角丸・禁止事項の正本 | 共通資産（原則変更しない） |
| `AGENTS.md` | 不変ルール・技術制約・データ層境界・ステージゲート（本ファイル） | 共通資産（原則変更しない） |
| `CLAUDE.md` | `CLAUDE.md` 規約を参照するハーネス向け互換エントリ（`@AGENTS.md` を参照） | 共通資産（原則変更しない） |
| `SPEC.md` | 今回作るミニアプリ固有の要件・データ型・画面構成・完了条件 | アプリごとに書き換える |
| `.agents/skills/` | フェーズ別ワークフロー手順の正本（`.claude/skills/` へ実体同期） | 共通資産（必要時のみ拡張） |
| `prompts/muse-handoff.template.md` | Phase B（Muse 側移植）へ渡す指示プロンプト雛形 | 共通資産（必要時のみ拡張） |

## 1. 優先順位・停止ルール（厳守）

1. **規範が矛盾した場合の優先度:** `SPEC.md`（機能要件・画面構成） ＞ `DESIGN.md`（色・余白・タイポグラフィ・トーン） ＞ 参考スクリーンショット（配色・余白感・角丸・極細ボーダー・文字サイズ比のみ参照し、ナビゲーションや画面構成はコピーしない）。
2. **`SPEC.md` 未記入ガード（Step 0 停止）:** `SPEC.md` のフロントマターが `status: draft` のまま、または `[アプリ名を入力]`・`[例：` などのプレースホルダが残っている場合は、**`src/` のコードを一切書かずに** `space-spec` スキルでユーザーと対話して `SPEC.md` を確定すること。
3. **画面構成の合意ゲート（Step 1 停止）:** `src/` を編集する前に、`375px`（スマホ）と `1280px`（PC）の画面構成案を簡潔に提示し、**ユーザーの明示的な合意を得てから実装に入る**こと。
4. **勝手な機能追加の禁止（Scope Creep 防止）:** `SPEC.md` に記載のない設定画面、通知アイコン、アカウント UI、アプリ内テーマ切替トグル、エクスポート機能などを独自に足さないこと（ローカル検証用のテーマ・状態切替は `src/dev/DevHarness.tsx` のみに閉じ込める）。

## 2. 技術スタックと制約（Muse Spaces 互換）

- **必須スタック:** React 19 / TypeScript / Tailwind CSS v4 / TanStack Query（必要に応じて Zod）。
- **外部ライブラリ制限:** `SPEC.md` で明示されたもの以外の外部 UI ライブラリや独自 Tailwind プラグインは導入しない。アイコンはインライン SVG または `lucide-react` に限定する。
- **トークン一元管理（Single Source of Truth）:**
  - 色・文字サイズ・角丸の値は `DESIGN.md` を正本とし、`npm run design:export` で `src/styles/tokens.generated.css` へ生成する（手編集禁止）。
  - コンポーネントでは `src/styles/tokens.css` が定義するセマンティック変数（`--muse-bg-canvas`, `--muse-bg-surface`, `--muse-text-primary` 等）と素の Tailwind ユーティリティクラスを使い、Light / Dark が自動切替される状態を保つ（生 HEX 値や `dark:` クラスの散在を避ける）。
- **classic script バンドル互換:** Muse Spaces の実行環境は `import map` や ES モジュール（`<script type="module">`）経由の CDN 読み込みに対応せず、Muse 側で React・依存ライブラリを含めて **classic script として事前バンドル**する前提である。外部 CDN URL や動的 `import()` に依存する設計にしないこと。
- **ホスト CSS 干渉対策（`.space-app-root` スコープ）:**
  - Muse Spaces のホスト側 unlayered CSS が Tailwind v4 の `@layer` より優先される問題を防ぐため、本ワークベンチの `src/styles/tokens.css` は **`.space-app-root` 配下に unlayered リセットと unlayered ユーティリティを展開**している。
  - アプリ最外層は必ず `AppShell.tsx`（`<div className="space-app-root">`）で囲み、コンポーネント側の JSX は `.space-app-root` の子要素として描画する。
  - ヒートマップのセルなど標準タップ領域（`44px`）より意図的に小さく固定したい要素は、`data-compact-target="true"` を付与したうえでインライン `style` で `padding: 0; minWidth: 0; minHeight: 0; width; height` を明示するか、`<div role="button" tabIndex={0}>` を使用する。

## 3. ディレクトリ構成と拡張ルール

Muse 移植時に「データ層だけ差し替えれば動く」状態を保つため、構成を浅く固定する。

```text
.
├─ DESIGN.md
├─ AGENTS.md
├─ CLAUDE.md
├─ SPEC.md
└─ src/
   ├─ App.tsx                   # Muse 移植対象のエントリ（DevHarness 非依存）
   ├─ main.tsx                  # ローカル Vite 起動用（DevHarness をマウント）
   ├─ types.ts                  # SPEC.md に基づく型定義（必要に応じて Zod スキーマ）
   ├─ styles/
   │  ├─ tokens.generated.css   # DESIGN.md から自動生成（手編集禁止）
   │  └─ tokens.css             # セマンティック変数・Light/Dark・ホスト CSS 対策
   ├─ data/
   │  ├─ repository.ts          # SpaceRepository 契約 & 実装エクスポート（Phase B 切替点）
   │  ├─ repository.mock.ts     # ローカル検証用の非同期 localStorage モック（インメモリフォールバック付）
   │  └─ useSpaceData.ts        # TanStack Query ラッパー（UI はこれ経由のみ）
   ├─ components/
   │  ├─ AppShell.tsx           # .space-app-root & QueryClientProvider 外枠
   │  ├─ MainView.tsx           # メイン画面（Loading / Empty / Error 状態を含む）
   │  └─ WidgetView.tsx         # Muse ホーム画面用のコンパクトウィジェット
   └─ dev/
      └─ DevHarness.tsx         # ローカル検証専用ツールバー（Muse 移植時は除外）
```

- **コンポーネント分割ルール:** 画面要素が増えて `MainView.tsx` が見通しにくくなる場合のみ、`src/components/` **直下にフラット**で補助コンポーネント（例：`ItemCard.tsx`, `ItemFormModal.tsx`）を追加してよい。`features/` や `pages/` のような深い階層は作らないこと。

## 4. データ層抽象化ルール（`SpaceRepository`）

- UI コンポーネント（`src/components/`）および `src/App.tsx` から `localStorage` / `sessionStorage` / `repository.mock.ts` / `spaces-sdk` / `src/dev/` を直接参照しないこと（ESLint および `npm run verify:boundaries` で機械検査される）。
- すべてのデータ取得・更新は `src/data/useSpaceData.ts` 経由のみとする。
- `SpaceRepository` のメソッドはすべて非同期（`Promise<T>`）とし、`WidgetView.tsx` 用の要約メソッド（`getWidgetSummary()` 等）も含める。
- `repository.mock.ts` はサンドボックス iframe 環境でも落ちないよう `localStorage` アクセスを `try/catch`＋インメモリフォールバックで保護し、日本語ダミーデータ（短・長タイトル混在で 3〜5 件）と `setMockDebugState`（Loading / Empty / Error 検証用）を維持すること。

## 5. ステージ別ワークフローとスキル対応

各フェーズの具体的な手順は `.agents/skills/`（互換パスとして `.claude/skills/` にも同一内容を同期）に定義されている。該当フェーズでは対応スキルを参照して進めること。

| ステージ | スキル名 | 主なゴール / 完了コマンド |
| :--- | :--- | :--- |
| **Step 0: 仕様確定** | `space-spec` | 対話で `SPEC.md` を記入し、`status: ready` に更新する |
| **Step 1-2: 設計合意〜実装** | `space-build` | 375px/1280px 構成案の承認後、`src/` 一式と 3 状態・`WidgetView` を実装 |
| **Step 3: 決定論的検証** | `space-verify` | `npm run verify`（静的ゲート＋Playwright 4パターン自動検証＋スクショ確認） |
| **Step 4: Muse ハンドオフ** | `space-handoff` | `npm run handoff` で `handoff/MUSE_HANDOFF.md` を生成し、ソース一式と共に Muse へ渡す |

### Phase B（Muse 側での `spaces-sdk` 移植・拡張の原則）

`npm run handoff` が生成する `handoff/MUSE_HANDOFF.md` には、Muse 側エージェントが厳守すべき以下の方針が含まれる。

1. **UI 変更禁止:** `src/components/` 配下の JSX 構造・Tailwind クラス・`src/styles/` は原則変更せず、見た目や日本語レイアウトを書き換えない。
2. **データ層のみの差し替え:** `src/data/repository.mock.ts` に代わる `spaces-sdk` 実装を作成し、`src/data/repository.ts` のエクスポート先だけを切り替える（`src/dev/` と `src/main.tsx` は持ち込まない）。
3. **classic script 事前バンドル:** `import map` や CDN 参照は使わず、React・依存ライブラリを含めて classic script 向けにビルドして組み込む。
4. **ホスト CSS 干渉確認:** 移植直後にスマホ幅・PC 幅で崩れがあれば `.space-app-root` 配下のスコープ付きスタイルのみで打ち消す。
5. **ウィジェット連携と継続拡張:** `WidgetView.tsx` を Muse ホームウィジェットへ接続し、以降の機能追加時も機能修正と見た目調整を混在させない。
