---
status: draft
app_name: ""
---

# SPEC.md — [アプリ名を入力]

<!--
  このファイルが `status: draft` のまま、または `[例：...]` プレースホルダが残っている間は、
  コーディングエージェントは実装を開始せず、対話で仕様を埋めるフェーズ（space-spec）に入ります。
  仕様が確定したらフロントマターを `status: ready` に変更してください。
-->

このファイルは、今回作成する Muse Spaces ミニアプリ固有の仕様を定義します。
デザイン規約は `DESIGN.md`、開発・検証・移植手順は `AGENTS.md` に従ってください。

## 1. アプリ概要

- **アプリ名:** [例：積読・読書ログ]
- **目的（1文で）:** [例：読みたい本と読書中の進捗を毎日開いて把握し、次に読む1冊を迷わず決める]
- **利用頻度・想定シーン:** [例：毎日夜にスマホで1分確認・週末に PC で整理]

## 2. 画面構成と主な機能

### メイン画面（`MainView.tsx`）

- **ヘッダー:** [例：タイトル＋右上に「追加」ピルボタン（Primary）]
- **絞り込み / 検索:** [例：検索バー（ピル型）＋ステータス切替タブ（すべて / 読書中 / 積読 / 読了）]
- **一覧表示:** [例：カード一覧。タイトル・著者・ステータスバッジ・最終更新日を表示。タップで詳細/編集]
- **主要操作（CRUD）:**
  - 追加：[例：モーダルシートからタイトル・著者・メモを登録]
  - 更新：[例：ステータス変更、メモ追記、チェック切替]
  - 削除：[例：確認ダイアログのうえ削除]

### ホーム画面ウィジェット（`WidgetView.tsx`）

- **表示する最重要指標（1〜2点）:** [例：今月の読了数（等幅数字）＋「読書中」の最新1件のタイトル]
- **補足ルール:** 操作フォームは置かず、一目で状況が分かる密度に絞る。

## 3. データモデル（`src/types.ts`）

```ts
export type ItemStatus = 'todo' | 'in_progress' | 'done';

export interface SpaceItem {
  id: string;
  title: string;
  note?: string;
  status: ItemStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface CreateItemInput {
  title: string;
  note?: string;
  status?: ItemStatus;
}

export interface UpdateItemInput {
  title?: string;
  note?: string;
  status?: ItemStatus;
}

export interface WidgetSummary {
  primaryCount: number;
  primaryLabel: string;
  highlightTitle?: string;
}
```

## 4. `SpaceRepository` 契約（`src/data/repository.ts`）

ローカル開発・検証フェーズでは `repository.mock.ts`（`localStorage`）で実装し、Muse 移植時に `spaces-sdk` へ差し替える対象メソッド。

- `listItems(): Promise<SpaceItem[]>`
- `createItem(input: CreateItemInput): Promise<SpaceItem>`
- `updateItem(id: string, patch: UpdateItemInput): Promise<SpaceItem>`
- `deleteItem(id: string): Promise<void>`
- `getWidgetSummary(): Promise<WidgetSummary>`

## 5. バックグラウンド同期・外部連携（Muse 移植時）

- **連携対象（任意）:** [例：なし / ありの場合は Gmail・カレンダー等の取得対象と反映先フィールドを記載]
- **更新ポリシー:** [例：自動取得した項目は「未確認」バッジを付け、手動編集済みの項目は上書きしない]

## 6. 状態別 UI と日本語マイクロコピー

- **Loading:** カード3件分のスケルトン表示
- **Empty:** 「まだ登録がありません。最初の1件を追加してみましょう。」＋「追加」ボタン
- **Error:** 「データの読み込みに失敗しました。」＋「再試行」ボタン
- **ダミーデータ（ローカル検証用）:** 自然な日本語のダミーデータを 4〜5 件用意する（短いタイトルと長めのタイトルを混ぜ、改行崩れを検証できるようにする）

## 7. 完了条件（Acceptance Criteria）

- [ ] `npm run verify`（静的検証＋Playwright 4パターン検証）がエラー 0 件で通過している
- [ ] `375px`（モバイル）と `1280px`（PC）の両方で横スクロール・文字切れ・ボタンの2行折り返しがない
- [ ] Light / Dark 両モードでコントラストと面の階層が `DESIGN.md` に一致している
- [ ] 追加・編集・削除・絞り込みがモックデータ上で問題なく動作し、リロード後も維持される
- [ ] Loading / Empty / Error 状態および `WidgetView.tsx` が確認できる
- [ ] UI コンポーネントが `repository.mock.ts` や `localStorage` に直接依存していない
