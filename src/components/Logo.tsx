import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { palette } from '../theme';

interface LogoMarkProps {
  size?: number;
  frame: string;
  check: string;
  ground: string;
}

function LogoMark({ size = 30, frame, check, ground }: LogoMarkProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 32 32"
      aria-hidden
      sx={{ width: size, height: size, flexShrink: 0 }}
    >
      <g transform="rotate(-7 15 17)" style={{ fill: 'none', stroke: frame }}>
        <rect x="4" y="6" width="22" height="22" rx="4" strokeWidth="2.2" />
        <rect x="7.5" y="9.5" width="15" height="15" rx="1.5" strokeWidth="1" />
      </g>
      <path
        d="M10 17.5l4 4L28.5 5"
        style={{
          fill: 'none',
          stroke: ground,
          strokeWidth: 6.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }}
      />
      <path
        d="M10 17.5l4 4L28.5 5"
        style={{
          fill: 'none',
          stroke: check,
          strokeWidth: 3,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }}
      />
    </Box>
  );
}

interface LogoProps {
  inverted?: boolean;
  to?: string;
}

export function Logo({ inverted = false, to }: LogoProps) {
  const text = inverted ? palette.railText : palette.graphite;
  const content = (
    <>
      <LogoMark
        frame={text}
        check={inverted ? '#9DB4F4' : palette.ink}
        ground={inverted ? palette.rail : palette.paper}
      />
      <Box
        component="span"
        sx={{
          fontWeight: 700,
          fontSize: 19,
          letterSpacing: '-0.01em',
          color: text,
          lineHeight: 1,
        }}
      >
        Resolve Aí
      </Box>
    </>
  );
  const layout = { display: 'inline-flex', alignItems: 'center', gap: 1.1 } as const;

  if (!to) return <Box sx={layout}>{content}</Box>;
  return (
    <Box
      component={RouterLink}
      to={to}
      aria-label="Resolve Aí, ir para a fila de ocorrências"
      sx={{
        ...layout,
        textDecoration: 'none',
        borderRadius: '6px',
        '&:focus-visible': {
          outline: `2px solid ${inverted ? '#FFFFFF' : palette.ink}`,
          outlineOffset: 4,
        },
      }}
    >
      {content}
    </Box>
  );
}
