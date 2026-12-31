# Muse Spaces（`spaces-sdk`）移植プロンプト

以下はローカル開発環境で `DESIGN.md`・`SPEC.md` 準拠の UI 検証と静的検査を完了したソースコード一式です。
この UI とデザインを維持したまま、Meta Muse Spaces（`spaces-sdk`）へ移植・ビルドしてください。

## 対象アプリ情報

- **アプリ名:** {{APP_NAME}}
- **仕様書:** 同梱の `SPEC.md` を参照
- **デザイン規約:** 同梱の `DESIGN.md` を参照
- **生成日時:** {{GENERATED_AT}}

## 厳守事項（Phase B 規約）

1. **UI・デザイン変更の禁止**
   - `src/components/` 配下の JSX 構造・Tailwind クラス、`src/styles/tokens.generated.css`、`src/styles/tokens.css` は原則そのまま維持してください。
   - 配色・角丸・余白・日本語マイクロコピー・レイアウト構造を勝手に書き換えないでください。
2. **データ層のみの差し替え**
   - `src/data/repository.mock.ts` の代わりに、`spaces-sdk` を使った永続化・CRUD・必要なバックグラウンド同期の実装（例：`src/data/repository.spaces.ts`）を作成してください。
   - 切り替えは `src/data/repository.ts` のエクスポート先のみを変更してください。
   - ローカル検証専用の `src/dev/` および `src/main.tsx` は移植対象に含めないでください。
3. **classic script としての事前バンドル**
   - `import map` や `<script type="module">` 経由の CDN 読み込みは試さず、React および依存ライブラリ（`@tanstack/react-query`, `lucide-react` 等）を含めて classic script 向けに事前バンドル（production minify）して組み込んでください。
4. **ホスト CSS 干渉への対処**
   - アプリ最外層は `AppShell.tsx` が提供する `.space-app-root` を維持してください。
   - 移植直後にスマホ幅（`375px` 相当）と PC 幅（`1280px` 相当）の Light / Dark を確認し、ホスト側 CSS の割り込みが発生した場合のみ `.space-app-root` 配下のスコープ付きスタイルで打ち消してください。
5. **ホーム画面ウィジェット連携**
   - `src/App.tsx` の `<App view="widget" />`（`src/components/WidgetView.tsx`）を Muse ホーム画面ウィジェットの表示へ接続し、`SpaceRepository.getWidgetSummary()` の結果を表示してください。
6. **継続的な機能拡張時の方針**
   - 移植後に機能追加・修正を行う場合も `DESIGN.md` のトークン・日本語タイポグラフィ・レスポンシブ制約を維持し、機能修正と見た目調整を混在させないでください。

## 移植対象ファイル一覧

{{FILE_LIST}}

## バックグラウンド同期・外部連携要件（`SPEC.md` 抜粋）

{{SYNC_SECTION}}

## データ型契約（`src/types.ts`）

```ts
{{TYPES_TS}}
```

## リポジトリ契約（`src/data/repository.ts`）

```ts
{{REPOSITORY_TS}}
```

## 移植後の完了確認チェックリスト

- [ ] `src/data/repository.ts` の差し替えのみで `MainView` の CRUD と永続化が動作する
- [ ] `WidgetView` が Muse ホーム画面ウィジェットに反映される
- [ ] Light / Dark 両モードで配色・文字コントラスト・カード階層が崩れていない
- [ ] スマホ幅・PC 幅で横スクロールやボタンの余白崩れ（ホスト CSS 干渉）が起きていない
- [ ] `import map` や外部 CDN 参照なしで classic script バンドルが正常起動する
