import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CssBaseline, ThemeProvider, useMediaQuery } from '@mui/material';
import { createAppTheme, tokensFor } from './theme';

export type ColorPreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'resolveai.theme';

interface ColorModeValue {
  preference: ColorPreference;
  mode: 'light' | 'dark';
  setPreference: (preference: ColorPreference) => void;
}

const ColorModeContext = createContext<ColorModeValue | null>(null);

function readPreference(): ColorPreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const [preference, setPreferenceState] = useState<ColorPreference>(readPreference);
  const mode = preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference;
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tokensFor(mode).rail);
  }, [mode]);

  const value = useMemo<ColorModeValue>(
    () => ({
      preference,
      mode,
      setPreference: (next) => {
        setPreferenceState(next);
        try {
          if (next === 'system') localStorage.removeItem(STORAGE_KEY);
          else localStorage.setItem(STORAGE_KEY, next);
        } catch {
          return;
        }
      },
    }),
    [preference, mode],
  );

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorMode() {
  const context = useContext(ColorModeContext);
  if (!context) throw new Error('useColorMode precisa estar dentro de AppThemeProvider');
  return context;
}
