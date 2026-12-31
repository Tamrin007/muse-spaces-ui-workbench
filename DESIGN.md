---
version: alpha
name: Muse Spaces JP
description: Meta Muse アプリの実画面（Light / Dark 両モード）に合わせたクールニュートラル基調・大きめ角丸・日本語最適化レスポンシブ設計の Muse Spaces（React 19 + TypeScript + Tailwind CSS v4）向けデザインシステム。
---

# Muse Spaces JP Design System

## Overview

Muse Spaces のミニアプリは、Meta Muse 本体のサイドバーやメインタブの中に自然に溶け込む「静かで明快な個人の作業場」を目指します。実画面の特徴である **クール寄りのニュートラルグレー階層（Light）**、**OLED 映えする漆黒ベース（Dark）**、**ピル型コントロールと大きめ角丸**、そして **日本語に最適化したゆとりある行間** を組み合わせ、毎日開いても疲れない UI を実現します。

ローカル環境での雛形実装および Muse での `spaces-sdk` 移植・拡張の双方において、本ファイルの YAML トークンを正規の値（Source of Truth）とし、Markdown 本文を判断基準として適用してください。CSS 変数は `npm run design:export` で `src/styles/tokens.generated.css` へ自動生成し、Light / Dark 切替やホスト CSS 干渉対策は `src/styles/muse-theme.css` で管理します。

## Colors

Muse 本体の配色は、暖色（黄み）ではなくわずかに青みのある **クールニュートラルグレー** と、ピンポイントで使う **鮮やかなブルー（実測 `#0174E9` ベース）** および **クリアなステータスカラー** で構成されます。

- **Brand / Semantic（共通）:**
  - **Primary / On Primary:** Light Mode の主要ボタンや高コントラスト要素。Dark Mode では背景に沈まないよう `colors.dark.primary` / `colors.dark.on-primary` へ反転します。
  - **Accent / On Accent:** Muse の鮮やかなブルー（実測 `#0174E9` を WCAG AA 4.5:1 以上を満たすよう `#0072E6` へ微調整）。プログレスバー、主要アクション、リンクに使用。
  - **Success / Warning / Danger:** ステータス表示に限定し、装飾には使わない。Dark Mode では `colors.dark.success-text` / `warning-text` / `danger-text` と各 `*-surface` を組み合わせて WCAG AA を維持します。
- **Light Mode（`colors.light`）:**
  - **Canvas:** チャットや目標画面のほぼ白に近いベース背景。
  - **Surface Group:** 設定モーダル外枠などのグループ背景。
  - **Surface:** モーダル内のグループカードなど、周囲より明るく浮かせる面。
  - **Surface Subtle:** 選択中タブ、検索バー、メッセージ入力欄、アシスタント吹き出し。
  - **Accent Subtle:** ユーザー発信やハイライトチップ用の淡いブルー面（濃い文字と組み合わせる）。
  - **Border:** 1px の極細区切り線（`#E5E7EB`）。
- **Dark Mode（`colors.dark`）:**
  - **Canvas:** ほぼ漆黒の OLED ベース背景（`#050505`）。
  - **Surface Group:** 漆黒ベースより一段明るいグループ背景（`#141415`）。
  - **Surface:** カード、入力欄、モーダル外枠の標準面（`#1F1F1F`）。
  - **Surface Subtle:** カード内の補助面・選択タブ・ニュートラルバッジ背景（`#2A2B2E`）。
  - **Surface Elevated:** モーダル内のグループカードなど一段浮いた面（`#353638`）。
  - **Primary / On Primary:** Dark 背景上で明確に視認できる反転主要ボタン（`#F5F5F7` 背景 + `#111111` 文字）。
  - **Accent Text / Success Text / Warning Text / Danger Text:** ダーク面上で WCAG AA（4.5:1 以上）を満たす高視認テキスト色と、それぞれの専用背景（`accent-subtle`, `success-surface`, `warning-surface`, `danger-surface`）。
  - **Border:** 繊細な極細ライン（`rgba(255, 255, 255, 0.10)`、不透明相当 `#363636`）。

```yaml
colors:
  primary: "#171717"
  on-primary: "#FFFFFF"
  accent: "#0072E6"
  on-accent: "#FFFFFF"
  success: "#16803C"
  warning: "#9A5B00"
  danger: "#C62828"
  light:
    canvas: "#FCFCFC"
    surface: "#FFFFFF"
    surface-group: "#F3F4F6"
    surface-subtle: "#E9EAEC"
    accent-subtle: "#B9DBFE"
    border: "#E5E7EB"
    text-primary: "#111111"
    text-secondary: "#5C5F66"
    success-surface: "#E8F8EE"
    warning-surface: "#FEF5E7"
    danger-surface: "#FEF3F2"
  dark:
    canvas: "#050505"
    surface: "#1F1F1F"
    surface-group: "#141415"
    surface-subtle: "#2A2B2E"
    surface-elevated: "#353638"
    primary: "#F5F5F7"
    on-primary: "#111111"
    accent-subtle: "#273747"
    border: "rgba(255, 255, 255, 0.10)"
    text-primary: "#F5F5F7"
    text-secondary: "#A1A4AB"
    accent-text: "#4DA3FF"
    success-text: "#34D36A"
    warning-text: "#FBBF24"
    danger-text: "#F87171"
    success-surface: "#223A2A"
    warning-surface: "#41331C"
    danger-surface: "#402525"
```

## Typography

日本語は欧文より字面が密で高さが出やすいため、本文は `1.65`〜`1.7` の行間を確保し、OS 標準の日本語ゴシックを優先します。

- **Font Stack:** `"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif` を標準とし、iOS / macOS / Windows すべてで自然な字形を保ちます。
- **Headlines（`sm` / `lg`）:** `word-break: keep-all` と `overflow-wrap: anywhere` を併用し、狭い画面で単語や助詞が1文字だけ不自然に折り返されるのを防ぎます。
- **Body & Labels:** 本文コンテナには `line-break: strict` を適用します。ボタン・タブ・チップのラベルは短い日本語に抑え、2行折り返しを防ぎます。
- **Numeric（`numeric-lg` / `numeric-md`）:** 金額・件数・進捗率・日付には等幅数字（`fontFeature: '"tnum" 1'` / CSS `font-variant-numeric: tabular-nums`）を必ず適用します。

```yaml
typography:
  body-md:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0.01em
  body-sm:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0.01em
  label-md:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
  label-sm:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  numeric-lg:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.02em
    fontFeature: '"tnum" 1'
  numeric-md:
    fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
  sm:
    headline-lg:
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
      fontSize: 20px
      fontWeight: 600
      lineHeight: 1.35
      letterSpacing: -0.01em
    headline-md:
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
      fontSize: 16px
      fontWeight: 600
      lineHeight: 1.4
  lg:
    headline-lg:
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
      fontSize: 24px
      fontWeight: 600
      lineHeight: 1.3
      letterSpacing: -0.01em
    headline-md:
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic UI", system-ui, sans-serif'
      fontSize: 18px
      fontWeight: 600
      lineHeight: 1.4
```

## Layout

モバイルファーストの **Fluid Single-Column（`sm`: 375px 基準）** と、デスクトップ・タブレットでの **Fixed-Max-Width Grid（`lg`: 最大幅 960px〜1120px 中央寄せ）** を採用します。

- **Spacing Scale:** `8px` を基本単位とし、微調整には `4px` ハーフステップを使います。セクション間の余白はカード内パディングより明確に広く取ります。
- **Zero Horizontal Overflow:** すべての画面幅（特に `375px`）で横スクロールを禁止します。3列以上のテーブルはモバイル幅でカード型の縦積みに切り替えます。
- **Touch Target:** モバイル操作を前提とし、ボタン・タブ・チェックボックス・リスト操作アイコンは最小 `44px × 44px` のタップ領域を確保します。ヒートマップのセルなど意図的に小さくする例外要素のみ `data-compact-target="true"` を付与し、インラインサイズで明示します。

```yaml
spacing:
  xs: 4px
  sm-unit: 8px
  md-unit: 16px
  lg-unit: 24px
  xl-unit: 32px
  touch-min: 44px
  sm:
    gutter: 12px
    margin: 16px
    columns: 1
  lg:
    gutter: 20px
    margin: 32px
    columns: 12
```

## Elevation & Depth

奥行きは濃いドロップシャドウではなく、**Tonal Layers（面の明度差）と極細の区切り線**で表現します。

- **Light Mode:** メイン画面は `{colors.light.canvas}` 上に `{colors.light.surface}` カードおよび `{colors.light.surface-subtle}` で選択・入力を区別し、設定モーダル等のグループ UI では `{colors.light.surface-group}` の上に純白の `{colors.light.surface}` カードを載せて浮かび上がらせます。
- **Dark Mode:** 漆黒の `{colors.dark.canvas}` → グループ `{colors.dark.surface-group}` → サーフェス `{colors.dark.surface}` → 補助面 `{colors.dark.surface-subtle}` → モーダル内カード `{colors.dark.surface-elevated}` の階層と極細ボーダー `{colors.dark.border}` で明確な奥行きを作ります。

## Shapes

Muse 実画面の特徴である **柔らかく大きめな角丸とピル型コントロール** を踏襲します。

- チェックボックスや小バッジは `10px`（`sm`）、選択中リスト行やタブは `14px`（`md`）、カードや吹き出しは `20px`（`lg`）、モーダルシートは `24px`（`xl`）、検索バー・入力欄・主要ボタン・アイコンボタンは完全なピル型 `9999px`（`full`）を使用します。

```yaml
rounded:
  sm: 10px
  md: 14px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

動きは iOS ネイティブアプリのように素早く控えめにし、装飾目的のループアニメーションは入れません。

- **What moves:** ボタンやタブの状態変化、モーダルシートの出入り、スケルトンの控えめな読み込み表現のみ。
- **Restraint:** `transform` と `opacity` のみを対象とし、`prefers-reduced-motion: reduce` を必ず尊重します。

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** 簡潔・穏やか・実用的。過剰な感嘆符（！）、煽り表現、長すぎる説明文を避けます。
- **Language consistency:** ラベル、プレースホルダー、空状態、エラー文言、確認ダイアログまで自然な日本語で統一し、英語の仮テキストを混入させません。
- **Button and action labels:** 「OK」「送信」などの曖昧な文言を避け、結果が分かる 2〜6 文字の短い動詞句（例：「追加」「保存」「削除」「絞り込む」）にして2行折り返しを防ぎます。
- **Empty, loading, and error states:**
  - Empty：何が入る場所かを1文で示し、最初の1件を作成するボタンをすぐ下に置く。
  - Loading：レイアウトシフトが起きないスケルトンを表示する。
  - Error：失敗した内容と「再試行」などの次のアクションを簡潔に示す。
- **Numbers, dates, and units:** 日付は `YYYY年M月D日` または `M月D日`、金額・件数・進捗率は等幅数字（`tabular-nums`）で表記します。

## Components

すべての UI コンポーネントは Tailwind CSS v4 の標準ユーティリティと `src/styles/muse-theme.css` のセマンティック CSS 変数（`--muse-bg-canvas`, `--muse-bg-surface`, `--muse-text-primary` 等）で構成し、OS の `prefers-color-scheme` および `[data-theme="light" | "dark"]` の双方で Light / Dark が自動切替されるようにします（コンポーネント側での `dark:` クラスの書き漏れを構造的に防ぎます）。

Muse のホーム画面ウィジェット（`WidgetView`）は「タイトル＋最重要の数値または直近 1〜2 件」に情報を絞り、フォームや過度な装飾を入れません。

```yaml
components:
  page-canvas-light:
    backgroundColor: "{colors.light.canvas}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.body-md}"
  page-canvas-dark:
    backgroundColor: "{colors.dark.canvas}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.body-md}"
  group-dark:
    backgroundColor: "{colors.dark.surface-group}"
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.lg}"
    padding: 16px
  modal-light:
    backgroundColor: "{colors.light.surface-group}"
    textColor: "{colors.light.text-primary}"
    rounded: "{rounded.xl}"
    padding: 20px
  modal-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.xl}"
    padding: 20px
  card-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  card-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  modal-card-dark:
    backgroundColor: "{colors.dark.surface-elevated}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  widget-card-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.numeric-lg}"
    rounded: "{rounded.lg}"
    padding: 16px
  widget-card-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.numeric-lg}"
    rounded: "{rounded.lg}"
    padding: 16px
  button-primary-light:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  button-primary-dark:
    backgroundColor: "{colors.dark.primary}"
    textColor: "{colors.dark.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  chip-accent-light:
    backgroundColor: "{colors.light.accent-subtle}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 10px
  chip-accent-dark:
    backgroundColor: "{colors.dark.accent-subtle}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 10px
  link-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.accent}"
    typography: "{typography.label-md}"
  link-dark:
    backgroundColor: "{colors.dark.surface-elevated}"
    textColor: "{colors.dark.accent-text}"
    typography: "{typography.label-md}"
  input-light:
    backgroundColor: "{colors.light.surface-subtle}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  input-dark:
    backgroundColor: "{colors.dark.surface-subtle}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  tab-active-light:
    backgroundColor: "{colors.light.surface-subtle}"
    textColor: "{colors.light.text-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 10px
  tab-active-dark:
    backgroundColor: "{colors.dark.surface-subtle}"
    textColor: "{colors.dark.text-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 10px
  badge-neutral-light:
    backgroundColor: "{colors.light.surface-subtle}"
    textColor: "{colors.light.text-secondary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-neutral-dark:
    backgroundColor: "{colors.dark.surface-subtle}"
    textColor: "{colors.dark.text-secondary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-success-light:
    backgroundColor: "{colors.light.success-surface}"
    textColor: "{colors.success}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-success-dark:
    backgroundColor: "{colors.dark.success-surface}"
    textColor: "{colors.dark.success-text}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  status-tracking-dark:
    backgroundColor: "{colors.dark.canvas}"
    textColor: "{colors.dark.success-text}"
    typography: "{typography.label-md}"
  badge-warning-light:
    backgroundColor: "{colors.light.warning-surface}"
    textColor: "{colors.warning}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-warning-dark:
    backgroundColor: "{colors.dark.warning-surface}"
    textColor: "{colors.dark.warning-text}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-danger-light:
    backgroundColor: "{colors.light.danger-surface}"
    textColor: "{colors.danger}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-danger-dark:
    backgroundColor: "{colors.dark.danger-surface}"
    textColor: "{colors.dark.danger-text}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  divider-light:
    backgroundColor: "{colors.light.border}"
    height: 1px
  divider-dark:
    backgroundColor: "{colors.dark.border}"
    height: 1px
```

## Do's and Don'ts

### Do

- Light / Dark 両モードで面の階層（Light：`#FCFCFC` / `#F3F4F6` / `#FFFFFF` / `#E9EAEC`、Dark：`#050505` / `#141415` / `#1F1F1F` / `#2A2B2E` / `#353638`）と Primary ボタン反転（Light `#171717` / Dark `#F5F5F7`）を明確に保つ。
- 検索バー・入力欄・主要アクションボタンはピル型（`full`）、カードやモーダルは大きめの角丸（`20px` / `24px`）で統一する。
- 色指定は `src/styles/muse-theme.css` のセマンティック CSS 変数経由で行い、Light / Dark 双方の視認性を担保する。
- データ層は抽象インターフェース（`SpaceRepository` 等）に閉じ込め、Loading・Empty・Error 状態を必ず実装する。
- `375px`（モバイル）と `1280px`（デスクトップ）の両方で Light / Dark 双方の視認性と日本語の改行を検証する。

### Don'ts

- 暖色系のベージュ・オフホワイトや、AI 生成ツール特有の紫〜青のネオングラデーション・濃い `box-shadow` を使わない。
- 日本語本文の行間を `1.4` 以下に詰めたり、狭いボタンに長い文言を入れて2行折り返しさせたりしない。
- MUI などの重い外部 UI ライブラリや、Spaces 環境で動かない独自 Tailwind プラグインを持ち込まない。
- Muse 側での `spaces-sdk` 移植や機能追加時に、確認済みの JSX 構造・Tailwind クラス・本ファイルのトークンを無断で書き換えない。
