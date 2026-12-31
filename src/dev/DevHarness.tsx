import { useEffect, useState } from 'react';
import { QueryClient } from '@tanstack/react-query';
import { App } from '../App';
import type { AppTheme } from '../components/AppShell';
import {
  resetMockItems,
  setMockDebugState,
  type MockDebugState,
} from '../data/repository.mock';

type PreviewView = 'main' | 'widget';

const HOST_INTERFERENCE_CSS = `
/* Simulated unlayered Muse host CSS interference (DevHarness only) */
button {
  padding: 14px 26px;
  min-width: 112px;
  min-height: 52px;
  border: 2px solid #dc2626;
  background-color: #fee2e2;
  color: #7f1d1d;
  border-radius: 4px;
}
input, textarea {
  padding: 16px;
  border: 2px solid #d97706;
}
`;

function parseInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get('theme');
  const theme: AppTheme =
    rawTheme === 'light' || rawTheme === 'dark' || rawTheme === 'system'
      ? rawTheme
      : 'system';

  const rawState = params.get('state');
  const state: MockDebugState =
    rawState === 'normal' ||
    rawState === 'loading' ||
    rawState === 'empty' ||
    rawState === 'error'
      ? rawState
      : 'normal';

  const view: PreviewView = params.get('view') === 'widget' ? 'widget' : 'main';
  const hostCss = params.get('hostCss') === 'on';
  const toolbarParam = params.get('toolbar');
  const showToolbar =
    toolbarParam === 'on'
      ? true
      : toolbarParam === 'off'
        ? false
        : import.meta.env.DEV;

  return { theme, state, view, hostCss, showToolbar };
}

function createPreviewClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/**
 * Local development & Playwright verification harness.
 * Excluded from Muse Spaces porting (do not import inside src/components/ or src/App.tsx).
 */
export function DevHarness() {
  const initial = parseInitialParams();
  const [theme, setTheme] = useState<AppTheme>(initial.theme);
  const [mockState, setMockState] = useState<MockDebugState>(() => {
    setMockDebugState(initial.state);
    return initial.state;
  });
  const [view, setView] = useState<PreviewView>(initial.view);
  const [hostCss, setHostCss] = useState<boolean>(initial.hostCss);
  const [collapsed, setCollapsed] = useState(false);
  const [queryClient, setQueryClient] = useState(createPreviewClient);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    const existing = document.getElementById('muse-host-interference-sim');
    if (hostCss) {
      if (!existing) {
        const styleEl = document.createElement('style');
        styleEl.id = 'muse-host-interference-sim';
        styleEl.textContent = HOST_INTERFERENCE_CSS;
        document.head.appendChild(styleEl);
      }
    } else if (existing) {
      existing.remove();
    }
    return () => {
      document.getElementById('muse-host-interference-sim')?.remove();
    };
  }, [hostCss]);

  function handleStateChange(next: MockDebugState) {
    setMockDebugState(next);
    setMockState(next);
    setQueryClient(createPreviewClient());
  }

  function handleResetData() {
    resetMockItems();
    setMockDebugState('normal');
    setMockState('normal');
    setQueryClient(createPreviewClient());
  }

  return (
    <div data-dev-harness="true">
      <div
        style={
          view === 'widget'
            ? {
                minHeight: '100dvh',
                padding: '24px 16px',
                backgroundColor: 'var(--muse-bg-canvas)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
              }
            : undefined
        }
      >
        <App view={view} theme={theme} queryClient={queryClient} />
      </div>

      {initial.showToolbar && (
        <aside
          aria-label="ローカル検証ツールバー"
          style={{
            position: 'fixed',
            right: '12px',
            bottom: '12px',
            zIndex: 9999,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '12px',
            color: '#f5f5f7',
            backgroundColor: 'rgba(17, 17, 17, 0.92)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: '16px',
            padding: collapsed ? '6px 12px' : '10px 12px',
            maxWidth: 'calc(100vw - 24px)',
          }}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#f5f5f7',
                cursor: 'pointer',
                fontWeight: 600,
                padding: '2px 4px',
              }}
            >
              Dev検証を開く
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <strong>Muse Dev Harness</strong>
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: 'none',
                    borderRadius: '9999px',
                    color: '#f5f5f7',
                    cursor: 'pointer',
                    padding: '2px 8px',
                    fontSize: '11px',
                  }}
                >
                  閉じる
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Theme
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as AppTheme)}
                    style={{
                      background: '#2a2b2e',
                      color: '#f5f5f7',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px',
                      padding: '2px 6px',
                      fontSize: '12px',
                    }}
                  >
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  State
                  <select
                    value={mockState}
                    onChange={(e) => handleStateChange(e.target.value as MockDebugState)}
                    style={{
                      background: '#2a2b2e',
                      color: '#f5f5f7',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px',
                      padding: '2px 6px',
                      fontSize: '12px',
                    }}
                  >
                    <option value="normal">Normal</option>
                    <option value="loading">Loading</option>
                    <option value="empty">Empty</option>
                    <option value="error">Error</option>
                  </select>
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  View
                  <select
                    value={view}
                    onChange={(e) => setView(e.target.value as PreviewView)}
                    style={{
                      background: '#2a2b2e',
                      color: '#f5f5f7',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px',
                      padding: '2px 6px',
                      fontSize: '12px',
                    }}
                  >
                    <option value="main">MainView</option>
                    <option value="widget">WidgetView</option>
                  </select>
                </label>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={hostCss}
                    onChange={(e) => setHostCss(e.target.checked)}
                  />
                  Host CSS干渉テスト
                </label>

                <button
                  type="button"
                  onClick={handleResetData}
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    border: 'none',
                    borderRadius: '9999px',
                    color: '#f5f5f7',
                    cursor: 'pointer',
                    padding: '3px 10px',
                    fontSize: '11px',
                  }}
                >
                  初期データに戻す
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
