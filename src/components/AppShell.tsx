import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export type AppTheme = 'system' | 'light' | 'dark';

export interface AppShellProps {
  children: ReactNode;
  embed?: 'page' | 'widget';
  theme?: AppTheme;
  queryClient?: QueryClient;
}

function createDefaultQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function AppShell({
  children,
  embed = 'page',
  theme = 'system',
  queryClient,
}: AppShellProps) {
  const [internalClient] = useState(createDefaultQueryClient);
  const client = queryClient ?? internalClient;

  return (
    <QueryClientProvider client={client}>
      <div
        className="space-app-root"
        data-embed={embed}
        data-theme={theme === 'system' ? undefined : theme}
      >
        {embed === 'widget' ? (
          <div className="w-full max-w-[380px] p-1">{children}</div>
        ) : (
          <div className="mx-auto w-full max-w-[1040px] px-4 py-5 lg:px-8 lg:py-8">
            {children}
          </div>
        )}
      </div>
    </QueryClientProvider>
  );
}
