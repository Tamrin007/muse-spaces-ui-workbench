---
name: space-spec
description: Use this skill when starting a new Muse Spaces mini-app or when SPEC.md still has `status: draft` or template placeholders. Guides an interactive interview to complete SPEC.md before any implementation code is written.
---

# Step 0: Muse Spaces 仕様確定（`SPEC.md` 作成）

## 目的

実装に入る前に、アプリ固有の要件・データ型・`SpaceRepository` 契約・ウィジェット指標・日本語マイクロコピーを `SPEC.md` に確定させます。

## 発火条件

- ユーザーから新しいミニアプリ作成の相談を受けたとき
- `SPEC.md` のフロントマターが `status: draft` のまま、または `[アプリ名を入力]`・`[例：` などのプレースホルダが残っているとき

## 手順

1. まず `SPEC.md` と `DESIGN.md` を読み込み、未確定項目を確認する。
   - **このフェーズでは `src/` 配下のコードを一切編集しないこと。**
2. ユーザーへ簡潔な質問（最大 4〜5 問）を行い、以下を確定する。
   - アプリ名と 1 文の目的、主な利用シーン（スマホ / PC）
   - メイン画面（`MainView.tsx`）の必須操作（CRUD、検索、絞り込み軸）
   - ホーム画面ウィジェット（`WidgetView.tsx`）に表示する最重要指標（1〜2 点）
   - 保存するデータ項目（タイトル・メモ・ステータス以外の追加フィールド有無）
   - Muse 移植時の外部連携・バックグラウンド同期の有無（不要なら「なし」）
3. 回答をもとに `SPEC.md` を書き換え、すべての `[例：...]` プレースホルダを具体値に置き換える。
   - `src/types.ts` の型定義案と `SpaceRepository` の非同期メソッド一覧を矛盾なく揃える。
   - Loading / Empty / Error の日本語マイクロコピーと、長短タイトルが混在する日本語ダミーデータ案（4〜5 件）を明記する。
4. ユーザーの最終確認を得たら、`SPEC.md` 先頭のフロントマターを `status: ready` および確定した `app_name` へ更新する。

## 完了条件

- `SPEC.md` に `status: ready` が設定されており、`[例：` や `[アプリ名を入力]` のプレースホルダが残っていないこと。
- 次のステップとして `space-build` スキルへ進む準備が整っていること。
