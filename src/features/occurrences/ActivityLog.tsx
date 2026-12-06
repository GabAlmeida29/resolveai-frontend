import { useState } from 'react';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import SignalCellularAltOutlinedIcon from '@mui/icons-material/SignalCellularAltOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { useActivity } from '../../api/hooks';
import type { ActivityEntry, OccurrenceStatus, Priority } from '../../api/types';
import { PRIORITY, STATUS } from '../../constants/labels';
import { formatDateTime, fromNow } from '../../constants/format';
import { palette } from '../../theme';

const VISIBLE = 6;

const ICONS = {
  STATUS: FlagOutlinedIcon,
  PRIORITY: SignalCellularAltOutlinedIcon,
  ASSIGNEE: PersonOutlineIcon,
  AWAITING_REPLY: ForumOutlinedIcon,
};

const status = (value: string | null) => STATUS[value as OccurrenceStatus]?.label ?? value;
const priority = (value: string | null) => PRIORITY[value as Priority]?.label ?? value;

function describeActivity(entry: ActivityEntry, requesterId: string) {
  const who = entry.changedBy.name;
  switch (entry.type) {
    case 'STATUS':
      return entry.from === null
        ? `${who} registrou a ocorrência`
        : `${who} mudou o status de ${status(entry.from)} para ${status(entry.to)}`;
    case 'PRIORITY':
      return `${who} mudou a prioridade de ${priority(entry.from)} para ${priority(entry.to)}`;
    case 'ASSIGNEE':
      if (!entry.from) return `${who} definiu ${entry.to} como responsável`;
      if (!entry.to) return `${who} tirou ${entry.from} da responsabilidade`;
      return `${who} trocou o responsável de ${entry.from} para ${entry.to}`;
    case 'AWAITING_REPLY':
      if (entry.to === 'true') return `${who} pediu uma resposta ao solicitante`;
      return entry.changedBy.id === requesterId
        ? `${who} respondeu à equipe`
        : `${who} retirou o pedido de resposta`;
  }
}

export function ActivityLog({
  occurrenceId,
  requesterId,
}: {
  occurrenceId: string;
  requesterId: string;
}) {
  const { data, isLoading } = useActivity(occurrenceId);
  const [all, setAll] = useState(false);

  const entries = [...(data ?? [])].reverse();
  const shown = all ? entries : entries.slice(0, VISIBLE);

  return (
    <Box component="section" aria-labelledby="historico">
      <Typography
        variant="h3"
        id="historico"
        sx={{ pt: 2.5, borderTop: `2px solid ${palette.graphite}` }}
      >
        Histórico de alterações
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Tudo o que mudou, das mais recentes para as mais antigas.
      </Typography>

      {isLoading && <Skeleton height={120} />}

      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {shown.map((entry) => {
          const Icon = ICONS[entry.type];
          return (
            <Box
              component="li"
              key={entry.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: '24px 1fr',
                columnGap: 1.25,
                py: 1.25,
                borderBottom: `1px solid ${palette.rule}`,
              }}
            >
              <Icon aria-hidden sx={{ fontSize: 18, mt: '2px', color: palette.graphiteSoft }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {describeActivity(entry, requesterId)}
                </Typography>
                {entry.note && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    “{entry.note}”
                  </Typography>
                )}
                <Typography
                  variant="body2"
                  color="text.secondary"
                  title={formatDateTime(entry.changedAt)}
                  sx={{ fontSize: 12.5 }}
                >
                  {formatDateTime(entry.changedAt)}, {fromNow(entry.changedAt)}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      {entries.length > VISIBLE && (
        <Button size="small" onClick={() => setAll((current) => !current)} sx={{ mt: 1, ml: -1 }}>
          {all ? 'Mostrar menos' : `Ver todas as ${entries.length} alterações`}
        </Button>
      )}
    </Box>
  );
}
