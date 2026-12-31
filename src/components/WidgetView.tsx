import { RefreshCw } from 'lucide-react';
import { useWidgetSummary } from '../data/useSpaceData';

export function WidgetView() {
  const { data, isPending, isError, refetch } = useWidgetSummary();

  return (
    <section aria-label="Muse ホーム画面ウィジェット" className="muse-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="jp-headline text-[14px] font-medium" style={{ color: 'var(--muse-text-secondary)' }}>
          ミニアプリ雛形
        </h2>
        <span
          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap"
          style={{
            backgroundColor: 'var(--muse-bg-surface-subtle)',
            color: 'var(--muse-text-secondary)',
          }}
        >
          Space
        </span>
      </div>

      {isPending ? (
        <div className="mt-3 space-y-2.5" aria-busy="true">
          <div className="muse-skeleton h-8 w-20 rounded-full" />
          <div className="muse-skeleton h-4 w-3/4 rounded-full" />
        </div>
      ) : isError ? (
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-[13px]" style={{ color: 'var(--muse-text-secondary)' }}>
            要約を読み込めませんでした。
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="muse-btn-subtle inline-flex items-center justify-center gap-1 px-3.5"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            <span>再試行</span>
          </button>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="muse-tabular text-[28px] leading-[1.2] font-semibold">
              {data?.primaryCount ?? 0}
            </span>
            <span className="text-[13px]" style={{ color: 'var(--muse-text-secondary)' }}>
              {data?.primaryLabel ?? '完了した項目'}
            </span>
          </div>

          <p
            className="truncate text-[13px] leading-[1.5]"
            style={{ color: 'var(--muse-text-secondary)' }}
          >
            {data?.highlightTitle
              ? `進行中：${data.highlightTitle}`
              : '進行中の項目はありません'}
          </p>
        </div>
      )}
    </section>
  );
}
