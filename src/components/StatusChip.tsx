import { Box } from '@mui/material';
import type { OccurrenceStatus, Priority } from '../api/types';
import { PRIORITY, STATUS } from '../constants/labels';
import { palette } from '../theme';

interface StampProps {
  status: OccurrenceStatus;
  date?: string;
  size?: 'small' | 'medium' | 'large';
  tilt?: number;
  animate?: boolean;
}

export function Stamp({ status, date, size = 'medium' }: StampProps) {
  const { label, ink } = STATUS[status];
  const fontSize = size === 'small' ? 13.5 : size === 'large' ? 17 : 14.5;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        color: ink,
        fontWeight: 700,
        fontSize,
        lineHeight: 1.3,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
      {date && (
        <Box component="span" sx={{ fontSize: 12.5, fontWeight: 500, opacity: 0.8 }}>
          {date}
        </Box>
      )}
    </Box>
  );
}

interface StatusChipProps {
  status: OccurrenceStatus;
  size?: 'small' | 'medium';
  seed?: string;
}

export function StatusChip({ status, size = 'medium' }: StatusChipProps) {
  return <Stamp status={status} size={size} />;
}

export function PriorityMark({ priority }: { priority: Priority }) {
  const { label, level } = PRIORITY[priority];
  const urgent = level === 4;
  return (
    <Box
      component="span"
      aria-label={`Prioridade ${label.toLowerCase()}`}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, whiteSpace: 'nowrap' }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: 12 }}
      >
        {[1, 2, 3, 4].map((bar) => (
          <Box
            key={bar}
            component="span"
            sx={{
              width: 3,
              height: 3 + bar * 2.25,
              bgcolor: bar <= level ? (urgent ? palette.urgent : palette.graphite) : palette.rule,
            }}
          />
        ))}
      </Box>
      <Box
        component="span"
        sx={{
          fontSize: 13.5,
          fontWeight: level >= 3 ? 600 : 400,
          color: urgent ? palette.urgent : 'inherit',
        }}
      >
        {label}
      </Box>
    </Box>
  );
}
