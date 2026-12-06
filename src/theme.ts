import { createTheme, type PaletteMode } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';

type StampInks = {
  ABERTA: string;
  EM_ANALISE: string;
  EM_ATENDIMENTO: string;
  RESOLVIDA: string;
  CANCELADA: string;
};

interface Tokens {
  paper: string;
  sheet: string;
  graphite: string;
  graphiteSoft: string;
  graphiteMute: string;
  rule: string;
  ruleStrong: string;
  rail: string;
  railText: string;
  ink: string;
  inkDark: string;
  inkTint: string;
  inkContrast: string;
  serial: string;
  stamp: StampInks;
  urgent: string;
  awaiting: string;
  awaitingTint: string;
  chartMuted: [string, string];
  text: string;
  stampBlend: 'multiply' | 'normal';
  shadow: string;
}

const lightTokens: Tokens = {
  paper: '#F3F5F7',
  sheet: '#FFFFFF',
  graphite: '#23272B',
  graphiteSoft: '#596067',
  graphiteMute: '#8A9097',
  rule: '#D8DDE2',
  ruleStrong: '#BFC6CD',
  rail: '#2B3035',
  railText: '#E6E8E4',
  ink: '#1F48B5',
  inkDark: '#183A93',
  inkTint: '#E4EAF8',
  inkContrast: '#FFFFFF',
  serial: '#C0261E',
  stamp: {
    ABERTA: '#A35F00',
    EM_ANALISE: '#6A3EA8',
    EM_ATENDIMENTO: '#1F48B5',
    RESOLVIDA: '#1C7547',
    CANCELADA: '#6B7076',
  },
  urgent: '#C0261E',
  awaiting: '#8A4B00',
  awaitingTint: '#FBF0DC',
  chartMuted: ['#B9BEC3', '#7D848B'],
  text: '#747678',
  stampBlend: 'multiply',
  shadow: 'rgba(35,39,43,0.18)',
};

const darkTokens: Tokens = {
  paper: '#16191C',
  sheet: '#1E2226',
  graphite: '#E4E7EA',
  graphiteSoft: '#A7AEB5',
  graphiteMute: '#7B838B',
  rule: '#2F353A',
  ruleStrong: '#434A51',
  rail: '#0F1214',
  railText: '#E6E8E4',
  ink: '#8DA8F2',
  inkDark: '#B3C5F6',
  inkTint: '#24314F',
  inkContrast: '#0E1830',
  serial: '#F26A60',
  stamp: {
    ABERTA: '#E3A548',
    EM_ANALISE: '#B998EA',
    EM_ATENDIMENTO: '#8DA8F2',
    RESOLVIDA: '#62C28E',
    CANCELADA: '#A0A7AE',
  },
  urgent: '#F26A60',
  awaiting: '#F0B65C',
  awaitingTint: '#33281A',
  chartMuted: ['#4A5157', '#7B838B'],
  text: '#A9ACAF',
  stampBlend: 'normal',
  shadow: 'rgba(0,0,0,0.55)',
};

export const tokensFor = (mode: PaletteMode) => (mode === 'dark' ? darkTokens : lightTokens);

const toVar = (key: string) => `--ra-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

function cssVars(t: Tokens) {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(t)) {
    if (typeof value === 'string') vars[toVar(key)] = value;
  }
  for (const [status, value] of Object.entries(t.stamp)) vars[`--ra-stamp-${status}`] = value;
  return vars;
}

const ref = (key: keyof Tokens) => `var(${toVar(key)})`;

export const palette = {
  paper: ref('paper'),
  sheet: ref('sheet'),
  graphite: ref('graphite'),
  graphiteSoft: ref('graphiteSoft'),
  graphiteMute: ref('graphiteMute'),
  rule: ref('rule'),
  ruleStrong: ref('ruleStrong'),
  rail: ref('rail'),
  railText: ref('railText'),
  ink: ref('ink'),
  inkDark: ref('inkDark'),
  inkTint: ref('inkTint'),
  serial: ref('serial'),
  stamp: {
    ABERTA: 'var(--ra-stamp-ABERTA)',
    EM_ANALISE: 'var(--ra-stamp-EM_ANALISE)',
    EM_ATENDIMENTO: 'var(--ra-stamp-EM_ATENDIMENTO)',
    RESOLVIDA: 'var(--ra-stamp-RESOLVIDA)',
    CANCELADA: 'var(--ra-stamp-CANCELADA)',
  },
  urgent: ref('urgent'),
  awaiting: ref('awaiting'),
  awaitingTint: ref('awaitingTint'),
  stampBlend: ref('stampBlend'),
};

export const font =
  '"BW Modelica", "Manrope Variable", "Manrope", system-ui, -apple-system, "Segoe UI", sans-serif';

const TRACKING = '0.01em';

export function createAppTheme(mode: PaletteMode) {
  const t = tokensFor(mode);
  return createTheme({
    palette: {
      mode,
      primary: { main: t.ink, dark: t.inkDark, contrastText: t.inkContrast },
      secondary: { main: t.graphite, contrastText: t.sheet },
      success: { main: t.stamp.RESOLVIDA },
      error: { main: t.serial },
      warning: { main: t.stamp.ABERTA },
      info: { main: t.ink },
      background: { default: t.paper, paper: t.sheet },
      text: { primary: t.text, secondary: t.text, disabled: t.graphiteMute },
      divider: t.rule,
      action: {
        hover: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(35,39,43,0.04)',
        selected: t.inkTint,
      },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: font,
      fontSize: 14,
      fontWeightRegular: 400,
      allVariants: { letterSpacing: TRACKING },
      h1: {
        fontSize: '1.75rem',
        fontWeight: 600,
        lineHeight: 1.2,
        color: t.graphite,
        letterSpacing: '-0.02em',
      },
      h2: {
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.25,
        color: t.graphite,
        letterSpacing: '-0.015em',
      },
      h3: { fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.35, color: t.graphite },
      h4: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.4, color: t.graphite },
      h6: { fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.35, color: t.graphite },
      subtitle1: { fontWeight: 600 },
      body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.55 },
      button: {
        textTransform: 'none',
        fontWeight: 600,
        letterSpacing: TRACKING,
        fontSize: '0.875rem',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@font-face': {
            fontFamily: '"BW Modelica"',
            fontStyle: 'normal',
            fontWeight: 400,
            fontDisplay: 'swap',
            src: [
              'local("BW Modelica Regular")',
              'local("BwModelica-Regular")',
              'url("/fonts/BwModelica-Regular.woff2") format("woff2")',
            ].join(', '),
          },
          ':root': { ...cssVars(t), colorScheme: mode },
          html: { scrollbarColor: `${t.ruleStrong} transparent` },
          body: {
            fontVariantNumeric: 'tabular-nums',
            caretColor: t.ink,
            color: t.text,
            letterSpacing: TRACKING,
          },
          '::selection': { backgroundColor: t.inkTint, color: t.graphite },
          a: { textUnderlineOffset: '3px' },
          '.skip-link': {
            position: 'absolute',
            left: 16,
            top: -48,
            zIndex: 2000,
            padding: '8px 14px',
            borderRadius: 6,
            background: t.sheet,
            color: t.ink,
            fontWeight: 600,
            '&:focus': { top: 12 },
          },
          ':focus-visible': { outline: `2px solid ${t.ink}`, outlineOffset: 2 },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
            },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 6, paddingInline: 16, minHeight: 38 },
          outlined: {
            borderColor: t.ruleStrong,
            '&:hover': { borderColor: t.graphiteSoft },
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiTextField: {
        defaultProps: {
          fullWidth: true,
          slotProps: { inputLabel: { shrink: true }, select: { displayEmpty: true } },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          inputMultiline: { overflowX: 'hidden', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { fontWeight: 500 },
          shrink: { color: t.graphiteSoft },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: t.sheet,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: t.ruleStrong },
            '&:hover:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline':
              { borderColor: t.graphiteSoft },
          },
        },
      },
      MuiLink: { defaultProps: { underline: 'hover' } },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 12, boxShadow: `0 18px 48px ${t.shadow}` } },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { border: `1px solid ${t.rule}`, boxShadow: `0 10px 28px ${t.shadow}` },
        },
      },
      MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.125rem', fontWeight: 600 } } },
      MuiTab: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 'none',
            backgroundColor: 'transparent',
            '--DataGrid-rowBorderColor': t.rule,
            '--DataGrid-containerBackground': t.paper,
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 600,
              fontSize: '0.8125rem',
              color: t.graphiteSoft,
            },
            '& .MuiDataGrid-row:hover': { backgroundColor: t.sheet },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': { outline: 'none' },
            '& .MuiDataGrid-cell:focus-visible, & .MuiDataGrid-columnHeader:focus-visible': {
              outline: `2px solid ${t.ink}`,
              outlineOffset: -2,
            },
          },
          columnHeaders: { borderBottom: `1px solid ${t.ruleStrong}` },
        },
      },
    },
  });
}
