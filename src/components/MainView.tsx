import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  useCreateSpaceItem,
  useDeleteSpaceItem,
  useSpaceItems,
  useUpdateSpaceItem,
} from '../data/useSpaceData';
import type { ItemStatus, SpaceItem } from '../types';

type FilterStatus = 'all' | ItemStatus;

const STATUS_TABS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'todo', label: '未着手' },
  { value: 'in_progress', label: '進行中' },
  { value: 'done', label: '完了' },
];

const STATUS_META: Record<
  ItemStatus,
  { label: string; bgVar: string; textVar: string; next: ItemStatus }
> = {
  todo: {
    label: '未着手',
    bgVar: 'var(--muse-bg-surface-subtle)',
    textVar: 'var(--muse-text-secondary)',
    next: 'in_progress',
  },
  in_progress: {
    label: '進行中',
    bgVar: 'var(--muse-bg-accent-subtle)',
    textVar: 'var(--muse-text-primary)',
    next: 'done',
  },
  done: {
    label: '完了',
    bgVar: 'var(--muse-bg-success-subtle)',
    textVar: 'var(--muse-text-success)',
    next: 'todo',
  },
};

function formatJapaneseDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function StatusIcon({ status }: { status: ItemStatus }) {
  if (status === 'done') {
    return <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--muse-text-success)' }} />;
  }
  if (status === 'in_progress') {
    return <Clock className="h-5 w-5 shrink-0" style={{ color: 'var(--muse-text-accent)' }} />;
  }
  return <Circle className="h-5 w-5 shrink-0" style={{ color: 'var(--muse-text-secondary)' }} />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="読み込み中">
      {[0, 1, 2].map((index) => (
        <div key={index} className="muse-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="muse-skeleton h-5 w-3/4 rounded-full" />
              <div className="muse-skeleton h-4 w-full rounded-full" />
              <div className="flex items-center gap-2 pt-1">
                <div className="muse-skeleton h-6 w-16 rounded-full" />
                <div className="muse-skeleton h-4 w-24 rounded-full" />
              </div>
            </div>
            <div className="muse-skeleton h-11 w-11 shrink-0 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MainView() {
  const { data: items, isPending, isError, refetch } = useSpaceItems();
  const createItem = useCreateSpaceItem();
  const updateItem = useUpdateSpaceItem();
  const deleteItem = useDeleteSpaceItem();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SpaceItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SpaceItem | null>(null);

  const [titleInput, setTitleInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [statusInput, setStatusInput] = useState<ItemStatus>('todo');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const list = items ?? [];
    const normalized = query.trim().toLowerCase();
    return list.filter((item) => {
      if (filter !== 'all' && item.status !== filter) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(normalized) ||
        (item.note ?? '').toLowerCase().includes(normalized)
      );
    });
  }, [items, filter, query]);

  const counts = useMemo(() => {
    const list = items ?? [];
    return {
      total: list.length,
      inProgress: list.filter((item) => item.status === 'in_progress').length,
      done: list.filter((item) => item.status === 'done').length,
    };
  }, [items]);

  function openCreateModal() {
    setEditingItem(null);
    setTitleInput('');
    setNoteInput('');
    setStatusInput('todo');
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(item: SpaceItem) {
    setEditingItem(item);
    setTitleInput(item.title);
    setNoteInput(item.note ?? '');
    setStatusInput(item.status);
    setFormError(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!titleInput.trim()) {
      setFormError('タイトルを入力してください。');
      return;
    }

    if (editingItem) {
      updateItem.mutate(
        {
          id: editingItem.id,
          patch: {
            title: titleInput,
            note: noteInput,
            status: statusInput,
          },
        },
        { onSuccess: closeModal },
      );
      return;
    }

    createItem.mutate(
      {
        title: titleInput,
        note: noteInput || undefined,
        status: statusInput,
      },
      { onSuccess: closeModal },
    );
  }

  function handleCycleStatus(item: SpaceItem) {
    updateItem.mutate({
      id: item.id,
      patch: { status: STATUS_META[item.status].next },
    });
  }

  function handleConfirmDelete() {
    if (!deletingItem) {
      return;
    }
    deleteItem.mutate(deletingItem.id, {
      onSuccess: () => setDeletingItem(null),
    });
  }

  const isSaving = createItem.isPending || updateItem.isPending;

  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="jp-headline text-[20px] leading-[1.35] font-semibold lg:text-[24px] lg:leading-[1.3]">
            ミニアプリ雛形
          </h1>
          <p className="mt-1 text-[13px] leading-[1.6]" style={{ color: 'var(--muse-text-secondary)' }}>
            SPEC.md を書き換えて自分専用の Muse Spaces アプリを構築します
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="muse-btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 px-4"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>追加</span>
        </button>
      </header>

      <section aria-label="概要指標" className="grid grid-cols-3 gap-3 lg:gap-4">
        <div className="muse-card p-3.5 lg:p-4">
          <p className="text-[12px] font-medium" style={{ color: 'var(--muse-text-secondary)' }}>
            合計
          </p>
          <p className="muse-tabular mt-1 text-[22px] leading-[1.2] font-semibold lg:text-[28px]">
            {isPending ? '—' : counts.total}
          </p>
        </div>
        <div className="muse-card p-3.5 lg:p-4">
          <p className="text-[12px] font-medium" style={{ color: 'var(--muse-text-secondary)' }}>
            進行中
          </p>
          <p
            className="muse-tabular mt-1 text-[22px] leading-[1.2] font-semibold lg:text-[28px]"
            style={{ color: 'var(--muse-text-accent)' }}
          >
            {isPending ? '—' : counts.inProgress}
          </p>
        </div>
        <div className="muse-card p-3.5 lg:p-4">
          <p className="text-[12px] font-medium" style={{ color: 'var(--muse-text-secondary)' }}>
            完了
          </p>
          <p
            className="muse-tabular mt-1 text-[22px] leading-[1.2] font-semibold lg:text-[28px]"
            style={{ color: 'var(--muse-text-success)' }}
          >
            {isPending ? '—' : counts.done}
          </p>
        </div>
      </section>

      <section aria-label="検索と絞り込み" className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--muse-text-secondary)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="キーワードで絞り込む"
            aria-label="項目を検索"
            className="muse-input w-full pr-11 pl-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="検索をクリア"
              className="absolute top-1/2 right-0 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="ステータスで絞り込み"
          className="grid grid-cols-4 gap-1.5 rounded-[16px] p-1"
          style={{
            backgroundColor: 'var(--muse-bg-surface-group)',
            border: '1px solid var(--muse-border-hairline)',
          }}
        >
          {STATUS_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.value)}
                className="muse-state-transition inline-flex min-h-[44px] items-center justify-center rounded-[14px] px-2 text-[14px] font-medium whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--muse-bg-surface-subtle)' : 'transparent',
                  color: active ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="項目一覧">
        {isPending ? (
          <LoadingSkeleton />
        ) : isError ? (
          <div className="muse-card p-6 text-center">
            <p className="text-[15px] font-medium">データの読み込みに失敗しました。</p>
            <p
              className="mt-1 text-[13px]"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              時間をおいてもう一度お試しください。
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="muse-btn-primary mt-4 inline-flex items-center justify-center gap-1.5 px-5"
            >
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>再試行</span>
            </button>
          </div>
        ) : (items?.length ?? 0) === 0 ? (
          <div className="muse-card p-6 text-center">
            <p className="text-[15px] font-medium">
              まだ登録がありません。最初の1件を追加してみましょう。
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="muse-btn-primary mt-4 inline-flex items-center justify-center gap-1.5 px-5"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>追加</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="muse-card p-6 text-center">
            <p className="text-[15px] font-medium">条件に一致する項目がありません。</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="muse-btn-subtle mt-4 inline-flex items-center justify-center px-5"
            >
              <span>条件を戻す</span>
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
            {filteredItems.map((item) => {
              const statusMeta = STATUS_META[item.status];
              return (
                <li key={item.id} className="muse-card flex flex-col justify-between gap-3 p-4">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(item)}
                      aria-label={`ステータスを変更（現在：${statusMeta.label}）`}
                      className="muse-state-transition -mt-1 -ml-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                    >
                      <StatusIcon status={item.status} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <h2 className="jp-headline text-[16px] leading-[1.4] font-semibold">
                        {item.title}
                      </h2>
                      {item.note && (
                        <p
                          className="mt-1 text-[13px] leading-[1.6]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-3"
                    style={{ borderTop: '1px solid var(--muse-border-hairline)' }}
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap"
                        style={{
                          backgroundColor: statusMeta.bgVar,
                          color: statusMeta.textVar,
                        }}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className="muse-tabular text-[12px] whitespace-nowrap"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {formatJapaneseDate(item.updatedAt)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`${item.title}を編集`}
                        className="muse-state-transition inline-flex h-11 w-11 items-center justify-center rounded-full"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        aria-label={`${item.title}を削除`}
                        className="muse-state-transition inline-flex h-11 w-11 items-center justify-center rounded-full"
                        style={{ color: 'var(--muse-text-danger)' }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-modal-title"
          className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:items-center sm:p-4"
          style={{ backgroundColor: 'var(--muse-backdrop-overlay)' }}
        >
          <div className="muse-modal-shell muse-animate-sheet w-full max-w-[520px] p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="item-modal-title" className="jp-headline text-[18px] font-semibold">
                {editingItem ? '項目を編集' : '項目を追加'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="閉じる"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="muse-modal-card space-y-4 p-4">
                <div>
                  <label
                    htmlFor="space-item-title"
                    className="block text-[14px] font-medium"
                  >
                    タイトル
                  </label>
                  <input
                    id="space-item-title"
                    type="text"
                    value={titleInput}
                    onChange={(event) => {
                      setTitleInput(event.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="例：次のリリース手順を整理する"
                    className="muse-input mt-2 w-full px-4"
                  />
                </div>

                <div>
                  <label
                    htmlFor="space-item-note"
                    className="block text-[14px] font-medium"
                  >
                    メモ（任意）
                  </label>
                  <textarea
                    id="space-item-note"
                    rows={3}
                    value={noteInput}
                    onChange={(event) => setNoteInput(event.target.value)}
                    placeholder="補足や確認ポイントを入力"
                    className="mt-2 w-full rounded-[14px] px-4 py-3 text-[15px] leading-[1.6]"
                    style={{
                      backgroundColor: 'var(--muse-bg-surface-subtle)',
                      color: 'var(--muse-text-primary)',
                    }}
                  />
                </div>

                <div>
                  <span className="block text-[14px] font-medium">ステータス</span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['todo', 'in_progress', 'done'] as const).map((status) => {
                      const active = statusInput === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusInput(status)}
                          className="min-h-[44px] rounded-full px-3 text-[14px] font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: active
                              ? 'var(--muse-btn-accent-bg)'
                              : 'var(--muse-bg-surface-subtle)',
                            color: active
                              ? 'var(--muse-btn-accent-fg)'
                              : 'var(--muse-text-primary)',
                          }}
                        >
                          {STATUS_META[status].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-[14px] px-3.5 py-2.5 text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--muse-bg-danger-subtle)',
                    color: 'var(--muse-text-danger)',
                  }}
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="muse-btn-subtle inline-flex items-center justify-center px-5"
                >
                  <span>キャンセル</span>
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="muse-btn-primary inline-flex items-center justify-center px-5"
                >
                  <span>{editingItem ? '保存' : '追加'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--muse-backdrop-overlay)' }}
        >
          <div className="muse-modal-shell muse-animate-sheet w-full max-w-[400px] p-5">
            <h2 id="delete-modal-title" className="jp-headline text-[18px] font-semibold">
              項目を削除しますか？
            </h2>
            <p
              className="mt-2 text-[14px] leading-[1.6]"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              「{deletingItem.title}」を削除します。この操作は元に戻せません。
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="muse-btn-subtle inline-flex items-center justify-center px-5"
              >
                <span>戻す</span>
              </button>
              <button
                type="button"
                disabled={deleteItem.isPending}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-[14px] font-medium whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--muse-bg-danger-subtle)',
                  color: 'var(--muse-text-danger)',
                }}
              >
                <span>削除</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
