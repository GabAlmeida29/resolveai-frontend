import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  ButtonBase,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import InsertChartOutlinedIcon from '@mui/icons-material/InsertChartOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import SettingsBrightnessOutlinedIcon from '@mui/icons-material/SettingsBrightnessOutlined';
import { useColorMode, type ColorPreference } from '../colorMode';
import { useAuth } from '../auth/AuthContext';
import { ROLE } from '../constants/labels';
import { palette } from '../theme';
import { PendingRatingGate } from '../features/occurrences/PendingRatingGate';
import { Logo } from './Logo';

const CONTENT_WIDTH = 1200;

const isQueue = (path: string) =>
  path === '/ocorrencias' || (path.startsWith('/ocorrencias/') && path !== '/ocorrencias/nova');

const THEME_OPTIONS: { value: ColorPreference; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Claro', icon: <LightModeOutlinedIcon sx={{ fontSize: 18 }} /> },
  { value: 'dark', label: 'Escuro', icon: <DarkModeOutlinedIcon sx={{ fontSize: 18 }} /> },
  {
    value: 'system',
    label: 'Sistema',
    icon: <SettingsBrightnessOutlinedIcon sx={{ fontSize: 18 }} />,
  },
];

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

function ThemeSwitch() {
  const { preference, setPreference } = useColorMode();
  return (
    <Box sx={{ px: 2, py: 1.25 }}>
      <Typography id="tema-label" variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
        Tema
      </Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={preference}
        aria-labelledby="tema-label"
        onChange={(_, value: ColorPreference | null) => value && setPreference(value)}
        sx={{
          '& .MuiToggleButton-root': {
            gap: 0.5,
            py: 0.5,
            fontSize: 12.5,
            fontWeight: 600,
            textTransform: 'none',
            color: 'text.secondary',
            '&.Mui-selected': { color: palette.ink, bgcolor: palette.inkTint },
          },
        }}
      >
        {THEME_OPTIONS.map((option) => (
          <ToggleButton
            key={option.value}
            value={option.value}
            aria-label={`Tema ${option.label.toLowerCase()}`}
          >
            {option.icon}
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

const topLink = {
  color: palette.railText,
  textDecoration: 'none',
  fontWeight: 600,
  fontSize: 14.5,
  px: 1.5,
  py: 1,
  borderRadius: '6px',
  position: 'relative',
  opacity: 0.82,
  '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.06)' },
  '&.active': { opacity: 1 },
  '&.active::after': {
    content: '""',
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: -12,
    height: 3,
    borderRadius: 2,
    bgcolor: '#9DB4F4',
  },
  '&:focus-visible': { outline: '2px solid #FFFFFF', outlineOffset: 2 },
} as const;

export function AppLayout() {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!user) return null;
  const manager = user.role === 'GESTOR';
  const queueLabel = manager ? 'Fila de ocorrências' : 'Minhas ocorrências';

  const go = (to: string) => {
    setAnchor(null);
    navigate(to);
  };

  const menuLink = (to: string, label: string, icon: ReactNode) => (
    <MenuItem key={to} selected={pathname === to} onClick={() => go(to)}>
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: palette.rail, color: palette.railText, backgroundImage: 'none' }}
      >
        <Toolbar
          component="nav"
          aria-label="Navegação principal"
          sx={{
            width: '100%',
            maxWidth: CONTENT_WIDTH + 80,
            mx: 'auto',
            px: { xs: 2, sm: 3, md: 5 },
            minHeight: { xs: 60, md: 64 },
            gap: 1,
          }}
        >
          <Logo inverted to="/ocorrencias" />
          <Box sx={{ flex: 1 }} />

          {wide && (
            <Box
              component={NavLink}
              to="/ocorrencias"
              className={isQueue(pathname) ? 'active' : undefined}
              aria-current={isQueue(pathname) ? 'page' : undefined}
              sx={topLink}
            >
              {queueLabel}
            </Box>
          )}

          {wide ? (
            <Button
              component={NavLink}
              to="/ocorrencias/nova"
              variant="contained"
              startIcon={<AddIcon />}
              sx={{
                ml: 1,
                bgcolor: '#3A63D6',
                color: '#FFFFFF',
                '&:hover': { bgcolor: '#2F55C4' },
              }}
            >
              Registrar ocorrência
            </Button>
          ) : (
            <Tooltip title="Registrar ocorrência">
              <IconButton
                component={NavLink}
                to="/ocorrencias/nova"
                aria-label="Registrar ocorrência"
                sx={{ color: palette.railText }}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          )}

          <ButtonBase
            onClick={(event) => setAnchor(event.currentTarget)}
            aria-label="Menu da conta"
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            sx={{
              ml: { xs: 0.5, md: 1.5 },
              pl: 0.5,
              pr: { xs: 0.5, md: 1 },
              py: 0.5,
              gap: 1,
              borderRadius: '999px',
              color: palette.railText,
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
              '&.Mui-focusVisible': { outline: '2px solid #FFFFFF', outlineOffset: 2 },
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: '#9DB4F4',
                color: '#14204A',
                fontWeight: 700,
                fontSize: 13.5,
              }}
            >
              {initials(user.name)}
            </Box>
            {wide && (
              <Box sx={{ textAlign: 'left', lineHeight: 1.2 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>
                  {user.name.split(' ')[0]}
                </Typography>
                <Typography sx={{ fontSize: 12, opacity: 0.7, lineHeight: 1.2 }}>
                  {ROLE[user.role]}
                </Typography>
              </Box>
            )}
            {wide && <ExpandMoreIcon fontSize="small" sx={{ opacity: 0.7 }} />}
          </ButtonBase>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 1, width: 300 } } }}
      >
        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
          <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {ROLE[user.role]}, {user.email}
          </Typography>
        </Box>
        <Divider />
        {!wide && menuLink('/ocorrencias', queueLabel, <InboxOutlinedIcon fontSize="small" />)}
        {manager &&
          menuLink('/relatorios', 'Relatórios', <InsertChartOutlinedIcon fontSize="small" />)}
        {manager && menuLink('/pessoas', 'Pessoas', <GroupOutlinedIcon fontSize="small" />)}
        {(manager || !wide) && <Divider />}
        <ThemeSwitch />
        <Divider />
        {menuLink('/trocar-senha', 'Trocar senha', <KeyOutlinedIcon fontSize="small" />)}
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logout();
            navigate('/entrar', { replace: true });
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sair</ListItemText>
        </MenuItem>
      </Menu>

      <Box
        component="main"
        id="conteudo"
        tabIndex={-1}
        sx={{
          width: '100%',
          maxWidth: CONTENT_WIDTH + 80,
          mx: 'auto',
          px: { xs: 2, sm: 3, md: 5 },
          py: { xs: 3, md: 5 },
          outline: 'none',
        }}
      >
        <Outlet />
      </Box>
      <PendingRatingGate />
    </Box>
  );
}
