# muse-spaces-ui-workbench

日本語 | [English](./README.en.md)

**任意のコーディング能力の高いエージェントやエージェントハーネスを使って、Meta Muse 本体のデザインに自然に馴染むミニアプリの UI をローカルで構築・検証し、Muse Spaces（`spaces-sdk`）へスムーズに移植するための UI ワークベンチです。**

## コンセプト：任意のコーディングエージェント × Muse の分業

Muse Spaces はチャットから手軽に自分専用の画面やデータ連携・バックグラウンド同期を組み込める一方、細部のレイアウト調整・日本語タイポグラフィ・Light / Dark のコントラスト検証・状態遷移の作り込みまでをすべて単一のチャット内で仕上げようとすると、試行回数や手戻りが増えがちです。

本ワークベンチでは、**「UI の設計・実装・自動検証」** と **「Muse Spaces への統合（永続化・外部連携・ウィジェット）」** を明確に分離します。

- **任意の強力なコーディングエージェント／ハーネスを使える利点:**
  - 普段使い慣れた高性能なコーディングモデルやエージェントハーネス（IDE・CLI・自律ループ等）をそのまま投入でき、コンポーネント設計・レスポンシブ調整・マイクロインタラクションを高いコード品質で素早く反復できます。
  - ローカルの型チェック・ESLint・Playwright 自動表示検証（`375px` / `1280px` × Light / Dark）と組み合わせることで、エージェントの実装結果を「見た目と仕様の両面で決定論的に検証済み」の状態まで仕上げられます。
  - オープンな `AGENTS.md` / `DESIGN.md` / Agent Skills（`SKILL.md`）規約を採用しているため、特定のエージェント製品にロックインされず、将来のモデルやハーネス更新にもそのまま追従できます。
- **Muse 側の強みに集中させる分業設計:**
  - UI とデータ層の境界を `SpaceRepository`（非同期インターフェース）に閉じ込めることで、Muse 側では検証済み UI を触らずに `src/data/repository.ts` の差し替え（`spaces-sdk` 永続化・外部連携）、ホーム画面ウィジェット接続、classic script ビルドだけに専念できます。

```mermaid
flowchart LR
  subgraph Local["Phase A: ローカル UI 構築（任意のコーディングエージェント / ハーネス）"]
    S0["Step 0: SPEC.md 確定\n(space-spec)"] --> S1["Step 1-2: 画面案合意 & 実装\n(space-build)"]
    S1 --> S2["Step 3: 静的 + 4パターン自動検証\n(space-verify / npm run verify)"]
    S2 --> S3["Step 4: ハンドオフ生成\n(space-handoff / npm run handoff)"]
  end
  subgraph Muse["Phase B: Meta Muse Spaces"]
    M1["ソース一式 + MUSE_HANDOFF.md を投入"] --> M2["repository.ts のみ spaces-sdk へ差し替え"]
    M2 --> M3["classic script ビルド & Widget 連携"]
  end
  S3 --> M1
```

## 主な特徴

- **決定論的セットアップ:** React 19 + TypeScript + Tailwind CSS v4 + TanStack Query + `@google/design.md@0.5.0`（バージョン固定）の動く最小構成を同梱。
- **トークン一元管理（Single Source of Truth）:** `DESIGN.md`（Light / Dark 全32コンポーネント WCAG AA 検証済）から `npm run design:export` で `src/styles/tokens.generated.css` を自動生成し、セマンティック CSS 変数（`--muse-*`）で Light / Dark を自動切替。
- **Muse ホスト CSS 干渉対策:** `src/styles/tokens.css` で `.space-app-root` 配下に unlayered リセットと unlayered Tailwind v4 ユーティリティを展開し、ホスト側 CSS の割り込みを防ぎつつ外部へのスタイル漏れもゼロにします。
- **ローカル検証専用 `DevHarness`:** `npm run dev` 起動時に Light / Dark、Normal / Loading / Empty / Error、`MainView` / `WidgetView`、**Muse ホスト CSS 干渉シミュレータ**をワンクリックで切替可能（Muse 移植対象からは完全分離）。
- **ステージゲート型 Agent Skills（マルチハーネス対応）:** `SPEC.md` が `status: draft` のまま実装へ進まないガード、設計承認ゲート、自動検証、ハンドオフ生成を 4 つの標準 `SKILL.md` スキルとして同梱。
- **機械的な品質ゲート（`npm run verify`）:** `designmd lint`、トークン同期確認、型チェック、ESLint（`src/components/` からの `localStorage` / `repository.mock` 直接参照禁止）、Playwright による 4 パターン（`375px` / `1280px` × Light / Dark）＋ホスト CSS 干渉＋CRUD 永続化検証を一括実行。

## Quick Start

### 1. セットアップ

GitHub の **Use this template**（または `git clone`）でリポジトリを作成し、依存をインストールします。

```bash
npm install
# Playwright の自動表示検証（verify:ui）を使う場合は初回のみブラウザを導入
npx playwright install chromium
```

ベーステンプレートの動作確認：

```bash
npm run dev       # DevHarness 付きでプレビュー起動
npm run verify    # 静的検証 + Playwright 4パターン自動検証を一括実行
```

### 2. Phase A：任意のコーディングエージェント／ハーネスで UI を作る

1. **Step 0（仕様確定）:** お使いのエージェントに「作りたいミニアプリのアイデア」を伝えます。`SPEC.md` が `status: draft` の間は `space-spec` スキルにより自動でヒアリングに入り、`SPEC.md` を `status: ready` へ仕上げます。
2. **Step 1–2（構成合意＆実装）:** `space-build` スキルにより、`375px` / `1280px` の画面構成案を承認したうえで `src/` を実装します。
3. **Step 3（検証）:** `npm run verify` を実行し、全ゲート通過と `artifacts/verify/` に出力されたスクリーンショットを確認します。
4. **Step 4（Muse ハンドオフ生成）:** `npm run handoff` を実行し、`handoff/MUSE_HANDOFF.md` を生成します。

### 3. Phase B：Meta Muse へ移植する

以下のファイル一式と `handoff/MUSE_HANDOFF.md` のプロンプトを Muse へ渡し、`spaces-sdk` 実装とビルドを依頼します。

- **渡すファイル:** `DESIGN.md`, `SPEC.md`, `src/App.tsx`, `src/types.ts`, `src/styles/*`, `src/data/*`, `src/components/*`
- **渡さないファイル:** `src/dev/DevHarness.tsx`, `src/main.tsx`, `scripts/`, `artifacts/`, `handoff/`

## エージェント規約の配置（マルチハーネス互換）

主要なエージェントハーネスが採用する 2 系統のファイル規約をどちらも標準サポートしています。

| 採用規約 | ルール読み込み元 | スキル読み込み元 | 補足 |
| :--- | :--- | :--- | :--- |
| **`AGENTS.md` / `.agents/` 規約** | `AGENTS.md` | `.agents/skills/*/SKILL.md` | 本ワークベンチの正本配置（オープン標準のフロントマターのみ使用） |
| **`CLAUDE.md` / `.claude/` 規約** | `CLAUDE.md`（`@AGENTS.md` 参照） | `.claude/skills/*/SKILL.md` | `.agents/skills/` と実体同期済（Windows 互換のためシンボリックリンク不使用） |

> `.agents/skills/` を編集した場合は `npm run skills:sync` を実行してください（`npm run verify:static` 内の `skills:check` で同期漏れを自動検知します）。

## 主要スクリプト

| コマンド | 内容 |
| :--- | :--- |
| `npm run dev` | ローカル開発サーバーを起動（`DevHarness` 有効） |
| `npm run build` | 型チェック＋Vite 本番ビルド |
| `npm run design:lint` | `DESIGN.md` を `@google/design.md` で構文・参照・WCAG コントラスト検査 |
| `npm run design:export` | `DESIGN.md` から `src/styles/tokens.generated.css` を再生成 |
| `npm run design:check` | `tokens.generated.css` が `DESIGN.md` と最新同期しているか検証 |
| `npm run verify:static` | `design:lint` / `design:check` / `skills:check` / `typecheck` / `lint` / `verify:boundaries` / `build` を一括実行 |
| `npm run verify:ui` | Playwright で 4 パターン・3 状態・Widget・ホスト CSS 干渉防御・CRUD 永続化を自動検証し `artifacts/verify/` にスクショ出力 |
| `npm run verify` | `verify:static` ＋ `verify:ui` を一括実行 |
| `npm run handoff` | Muse Phase B 用の移植プロンプト `handoff/MUSE_HANDOFF.md` を生成 |
| `npm run skills:sync` | `.agents/skills/` の内容を `.claude/skills/` へ同期 |

## ディレクトリ構成

```text
muse-spaces-ui-workbench/
├─ README.md / README.en.md
├─ LICENSE
├─ DESIGN.md                        # デザインシステム正本（@google/design.md 準拠）
├─ AGENTS.md                        # エージェント共通規約・優先順位・停止ルール
├─ CLAUDE.md                        # 互換エントリ（@AGENTS.md）
├─ SPEC.md                          # アプリ仕様書テンプレ（status: draft ガード付）
├─ .agents/skills/                  # フェーズ別スキル正本（space-spec / build / verify / handoff）
├─ .claude/skills/                  # 互換パス用同期コピー
├─ prompts/
│  └─ muse-handoff.template.md      # Muse Phase B 移植プロンプト雛形
├─ scripts/
│  ├─ export-design-tokens.mjs      # DESIGN.md → tokens.generated.css 生成・同期チェック
│  ├─ verify-boundaries.mjs         # SpaceRepository 境界・Don'ts・CDN 禁止の静的検証
│  ├─ verify-ui.mjs                 # Playwright 4パターン自動表示・操作検証
│  ├─ generate-handoff.mjs          # handoff/MUSE_HANDOFF.md 生成
│  └─ sync-skills.mjs               # .agents/skills ↔ .claude/skills 同期・検査
└─ src/
   ├─ App.tsx                       # Muse 移植エントリ（DevHarness 非依存）
   ├─ main.tsx                      # ローカル開発エントリ
   ├─ types.ts                      # データモデル型定義
   ├─ styles/
   │  ├─ tokens.generated.css       # 自動生成（手編集禁止）
   │  └─ tokens.css                 # Light/Dark セマンティック変数・ホスト CSS 干渉対策
   ├─ data/
   │  ├─ repository.ts              # SpaceRepository 契約 & 実装切替点
   │  ├─ repository.mock.ts         # ローカル非同期 localStorage モック（インメモリフォールバック付）
   │  └─ useSpaceData.ts            # TanStack Query フック
   ├─ components/
   │  ├─ AppShell.tsx               # .space-app-root & QueryClientProvider
   │  ├─ MainView.tsx               # メイン画面（Loading / Empty / Error 完備）
   │  └─ WidgetView.tsx             # Muse ホーム画面ウィジェット
   └─ dev/
      └─ DevHarness.tsx             # ローカル検証専用ツールバー（移植除外）
```

## 注意事項・免責

- **非公式プロジェクト:** 本リポジトリはコミュニティ製の非公式プロジェクトであり、Meta（Muse）をはじめとする各プラットフォーム・ツール提供元とは一切関係ありません。
- **仕様変動について（最終動作確認日：2026年12月31日）:** Meta Muse Spaces および `@google/design.md`（現在 `alpha`、本ワークベンチでは `0.5.0` に固定）は活発にアップデートされています。classic script 制約・ホスト CSS 挙動・`spaces-sdk` の仕様は将来変更される可能性があります。
- **ライセンス:** [MIT License](./LICENSE)
