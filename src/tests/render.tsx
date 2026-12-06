import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppThemeProvider } from '../colorMode';
import { AuthProvider } from '../auth/AuthContext';
import { App } from '../App';
import { users } from './mocks/data';

function renderWithProviders(ui: ReactNode, { route = '/' }: { route?: string } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    user: userEvent.setup({ delay: null }),
    queryClient,
    ...render(
      <AppThemeProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[route]}>
            <AuthProvider>{ui}</AuthProvider>
          </MemoryRouter>
        </QueryClientProvider>
      </AppThemeProvider>,
    ),
  };
}

export function renderApp(route: string, as?: string) {
  if (as) {
    const user = users.find((u) => u.email === as);
    if (!user) throw new Error(`Usuário de teste inexistente: ${as}`);
    localStorage.setItem('resolveai.token', `token-${user.id}`);
  }
  return renderWithProviders(<App />, { route });
}

export const GESTOR = 'gestor@resolveai.com';
export const JOAO = 'joao@resolveai.com';
export const ANA = 'ana@resolveai.com';
