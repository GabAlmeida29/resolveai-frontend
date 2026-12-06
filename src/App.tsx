import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { RedirectIfAuthenticated, RequireAuth } from './auth/RequireAuth';
import { homePath } from './auth/paths';
import { useAuth } from './auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { OccurrenceListPage } from './features/occurrences/OccurrenceListPage';
import { NewOccurrencePage } from './features/occurrences/NewOccurrencePage';
import { OccurrenceDetailPage } from './features/occurrences/OccurrenceDetailPage';
import { Loading } from './components/Feedback';
import { NotFoundPage } from './features/NotFoundPage';
import { ChangePasswordPage } from './features/account/ChangePasswordPage';

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);

const PeoplePage = lazy(() =>
  import('./features/people/PeoplePage').then((module) => ({ default: module.PeoplePage })),
);

function Home() {
  const { user, status } = useAuth();
  if (status === 'loading') return null;
  return <Navigate to={user ? homePath(user.role) : '/entrar'} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<RedirectIfAuthenticated />}>
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/trocar-senha" element={<ChangePasswordPage />} />
        <Route element={<AppLayout />}>
          <Route path="/ocorrencias" element={<OccurrenceListPage />} />
          <Route path="/ocorrencias/nova" element={<NewOccurrencePage />} />
          <Route path="/ocorrencias/:id" element={<OccurrenceDetailPage />} />
          <Route element={<RequireAuth roles={['GESTOR']} />}>
            <Route
              path="/relatorios"
              element={
                <Suspense fallback={<Loading label="Carregando relatórios" />}>
                  <DashboardPage />
                </Suspense>
              }
            />
            <Route
              path="/pessoas"
              element={
                <Suspense fallback={<Loading label="Carregando pessoas" />}>
                  <PeoplePage />
                </Suspense>
              }
            />
          </Route>
          <Route path="/painel" element={<Navigate to="/ocorrencias" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
