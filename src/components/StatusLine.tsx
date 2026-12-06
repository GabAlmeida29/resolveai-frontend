import { Box, Typography } from '@mui/material';
import type { HistoryEntry, OccurrenceStatus } from '../api/types';
import { ROLE, STATUS, STATUS_ORDER } from '../constants/labels';
import { formatDate, formatDateTime } from '../constants/format';
import { palette } from '../theme';
import { Stamp } from './StatusChip';

interface Props {
  status: OccurrenceStatus;
  history: HistoryEntry[];
  freshStatus?: OccurrenceStatus | null;
}

type Stop = { status: OccurrenceStatus; reached: boolean; current: boolean; entry?: HistoryEntry };

function buildStops(status: OccurrenceStatus, history: HistoryEntry[]): Stop[] {
  const reachedAt = new Map(history.map((entry) => [entry.toStatus, entry]));
  const canceled = status === 'CANCELADA';
  const lastReachedIndex = canceled
    ? Math.max(...STATUS_ORDER.map((s, i) => (reachedAt.has(s) ? i : -1)))
    : STATUS_ORDER.indexOf(status);

  const stops: Stop[] = STATUS_ORDER.slice(0, canceled ? lastReachedIndex + 1 : undefined).map(
    (s, index) => ({
      status: s,
      reached: index <= lastReachedIndex,
      current: !canceled && s === status,
      entry: reachedAt.get(s),
    }),
  );

  if (canceled)
    stops.push({
      status: 'CANCELADA',
      reached: true,
      current: true,
      entry: reachedAt.get('CANCELADA'),
    });
  return stops;
}

const TILTS = [-2.5, 1.5, -1, 2];

export function StatusLine({ status, history, freshStatus }: Props) {
  const stops = buildStops(status, history);

  return (
    <Box
      component="ol"
      aria-label="Linha do tempo da ocorrência"
      sx={{ listStyle: 'none', m: 0, p: 0 }}
    >
      {stops.map((stop, index) => {
        const isLast = index === stops.length - 1;
        return (
          <Box
            component="li"
            key={stop.status}
            aria-current={stop.current ? 'step' : undefined}
            sx={{
              display: 'grid',
              gridTemplateColumns: '150px 1fr',
              columnGap: 2,
              alignItems: 'start',
              py: 2,
              borderBottom: isLast ? 'none' : `1px solid ${palette.rule}`,
            }}
          >
            <Box sx={{ pt: 0.5 }}>
              {stop.reached ? (
                <Stamp
                  status={stop.status}
                  date={stop.entry ? formatDate(stop.entry.changedAt) : undefined}
                  tilt={TILTS[index % TILTS.length]}
                  animate={freshStatus === stop.status}
                />
              ) : (
                <Box
                  component="span"
                  sx={{ color: palette.graphiteMute, fontSize: 14.5, fontWeight: 600 }}
                >
                  {STATUS[stop.status].label}
                </Box>
              )}
            </Box>
            <Box sx={{ pt: 0.5 }}>
              {stop.entry ? (
                <>
                  <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                    {stop.entry.changedBy.name}{' '}
                    <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                      ({ROLE[stop.entry.changedBy.role].toLowerCase()})
                    </Box>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDateTime(stop.entry.changedAt)}
                  </Typography>
                  {stop.entry.note && (
                    <Typography
                      variant="body2"
                      sx={{ mt: 0.75, color: palette.ink, fontStyle: 'italic' }}
                    >
                      “{stop.entry.note}”
                    </Typography>
                  )}
                </>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ pt: 0.75 }}>
                  Aguardando
                </Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
