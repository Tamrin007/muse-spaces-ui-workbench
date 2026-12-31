import type {
  CreateItemInput,
  ItemStatus,
  SpaceItem,
  UpdateItemInput,
  WidgetSummary,
} from '../types';
import type { SpaceRepository } from './repository';

const STORAGE_KEY = 'muse-spaces-ui-workbench:items:v1';
const SIMULATED_DELAY_MS = 120;

export type MockDebugState = 'normal' | 'loading' | 'empty' | 'error';

let debugState: MockDebugState = 'normal';
let memoryFallback: string | null = null;

const SEED_ITEMS: SpaceItem[] = [
  {
    id: 'seed-1',
    title: '週次の振り返りテンプレートを整理する',
    note: '金曜の夜に5分で記入できる項目だけに絞る。',
    status: 'in_progress',
    createdAt: '2026-12-26T09:00:00.000Z',
    updatedAt: '2026-12-30T11:30:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'モバイル375px幅での日本語折り返しとタップ領域の最終確認',
    note: '長めのタイトルやメモが入ったときにカードの高さと余白が崩れないか確認する。',
    status: 'todo',
    createdAt: '2026-12-27T13:15:00.000Z',
    updatedAt: '2026-12-29T18:45:00.000Z',
  },
  {
    id: 'seed-3',
    title: '買い出しメモの定番リストを更新',
    status: 'done',
    createdAt: '2026-12-20T08:00:00.000Z',
    updatedAt: '2026-12-28T07:20:00.000Z',
  },
  {
    id: 'seed-4',
    title: 'Muse ホームウィジェットに表示する指標を決める',
    note: '最重要の数値1つと直近の1件だけに絞る。',
    status: 'done',
    createdAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-25T15:00:00.000Z',
  },
];

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback;
  }
}

function safeSetItem(key: string, value: string): void {
  memoryFallback = value;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe fallback: keep in memory
  }
}

function readItems(): SpaceItem[] {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) {
    safeSetItem(STORAGE_KEY, JSON.stringify(SEED_ITEMS));
    return SEED_ITEMS.map((item) => ({ ...item }));
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as SpaceItem[];
    }
  } catch {
    // Corrupt storage falls back to seed data
  }
  safeSetItem(STORAGE_KEY, JSON.stringify(SEED_ITEMS));
  return SEED_ITEMS.map((item) => ({ ...item }));
}

function writeItems(items: SpaceItem[]): void {
  safeSetItem(STORAGE_KEY, JSON.stringify(items));
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function applyDebugBehavior<T>(resolver: () => T): Promise<T> {
  if (debugState === 'loading') {
    // Intentionally stay pending while simulating the loading state in DevHarness
    return new Promise<T>(() => {});
  }
  await wait(SIMULATED_DELAY_MS);
  if (debugState === 'error') {
    throw new Error('ローカル検証用の擬似エラーが発生しました。');
  }
  return resolver();
}

/** Local DevHarness helper (never imported by src/components/). */
export function setMockDebugState(next: MockDebugState): void {
  debugState = next;
}

/** Local DevHarness helper (never imported by src/components/). */
export function getMockDebugState(): MockDebugState {
  return debugState;
}

/** Local DevHarness helper (never imported by src/components/). */
export function resetMockItems(): void {
  writeItems(SEED_ITEMS.map((item) => ({ ...item })));
}

export const spaceRepository: SpaceRepository = {
  async listItems(): Promise<SpaceItem[]> {
    return applyDebugBehavior(() => {
      if (debugState === 'empty') {
        return [];
      }
      return readItems().sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    });
  },

  async createItem(input: CreateItemInput): Promise<SpaceItem> {
    await wait(SIMULATED_DELAY_MS);
    const now = new Date().toISOString();
    const status: ItemStatus = input.status ?? 'todo';
    const next: SpaceItem = {
      id: createId(),
      title: input.title.trim(),
      note: input.note?.trim() || undefined,
      status,
      createdAt: now,
      updatedAt: now,
    };
    const items = readItems();
    writeItems([next, ...items]);
    return next;
  },

  async updateItem(id: string, patch: UpdateItemInput): Promise<SpaceItem> {
    await wait(SIMULATED_DELAY_MS);
    const items = readItems();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error('対象の項目が見つかりませんでした。');
    }
    const current = items[index];
    const updated: SpaceItem = {
      ...current,
      title: patch.title !== undefined ? patch.title.trim() : current.title,
      note: patch.note !== undefined ? patch.note.trim() || undefined : current.note,
      status: patch.status ?? current.status,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    writeItems(items);
    return updated;
  },

  async deleteItem(id: string): Promise<void> {
    await wait(SIMULATED_DELAY_MS);
    const items = readItems();
    writeItems(items.filter((item) => item.id !== id));
  },

  async getWidgetSummary(): Promise<WidgetSummary> {
    return applyDebugBehavior(() => {
      const items = debugState === 'empty' ? [] : readItems();
      const doneCount = items.filter((item) => item.status === 'done').length;
      const activeItem =
        items.find((item) => item.status === 'in_progress') ??
        items.find((item) => item.status === 'todo');
      return {
        primaryCount: doneCount,
        primaryLabel: '完了した項目',
        highlightTitle: activeItem?.title,
      };
    });
  },
};
