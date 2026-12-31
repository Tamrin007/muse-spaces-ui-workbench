import type { QueryClient } from '@tanstack/react-query';
import { AppShell, type AppTheme } from './components/AppShell';
import { MainView } from './components/MainView';
import { WidgetView } from './components/WidgetView';

export interface AppProps {
  view?: 'main' | 'widget';
  theme?: AppTheme;
  queryClient?: QueryClient;
}

/**
 * Pure Muse Spaces application entry (zero dev-only dependencies).
 */
export function App({ view = 'main', theme = 'system', queryClient }: AppProps) {
  return (
    <AppShell
      embed={view === 'widget' ? 'widget' : 'page'}
      theme={theme}
      queryClient={queryClient}
    >
      {view === 'widget' ? <WidgetView /> : <MainView />}
    </AppShell>
  );
}
