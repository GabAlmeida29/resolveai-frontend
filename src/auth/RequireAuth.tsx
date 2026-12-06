import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './AuthContext';
import type { Role } from '../api/types';
import { homePath } from './paths';

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
        <CircularProgress aria-label="Carregando sessão" />
      </Box>
    );
  }

  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  if (user.mustChangePassword && location.pathname !== '/trocar-senha') {
    return <Navigate to="/trocar-senha" replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to={homePath(user.role)} replace />;
  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { user, status } = useAuth();
  if (status === 'loading') return null;
  if (user) return <Navigate to={homePath(user.role)} replace />;
  return <Outlet />;
}
