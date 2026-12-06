import { useState } from 'react';
import {
  Alert,
  Box,
  FormControlLabel,
  MenuItem,
  Snackbar,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useAssign, useChangePriority, useManagers, useSetAwaiting } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { OccurrenceDetail, Priority } from '../../api/types';
import { PRIORITIES, PRIORITY } from '../../constants/labels';

export function ManagerControls({ occurrence }: { occurrence: OccurrenceDetail }) {
  const { data: managers = [] } = useManagers();
  const priority = useChangePriority(occurrence.id);
  const assign = useAssign(occurrence.id);
  const awaiting = useSetAwaiting(occurrence.id);
  const closed = occurrence.status === 'RESOLVIDA' || occurrence.status === 'CANCELADA';
  const error = priority.error ?? assign.error ?? awaiting.error;
  const [saved, setSaved] = useState<string | null>(null);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {error && <Alert severity="error">{errorMessage(error)}</Alert>}
      <TextField
        select
        size="small"
        label="Prioridade"
        value={occurrence.priority}
        disabled={closed || priority.isPending}
        onChange={(event) => {
          const value = event.target.value as Priority;
          priority.mutate(value, {
            onSuccess: () => setSaved(`Prioridade alterada para ${PRIORITY[value].label}.`),
          });
        }}
      >
        {PRIORITIES.map((value) => (
          <MenuItem key={value} value={value}>
            {PRIORITY[value].label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Responsável"
        value={occurrence.assignee?.id ?? ''}
        disabled={closed || assign.isPending}
        onChange={(event) => {
          const id = event.target.value || null;
          const name = managers.find((manager) => manager.id === id)?.name;
          assign.mutate(id, {
            onSuccess: () =>
              setSaved(name ? `${name} agora é o responsável.` : 'Ocorrência sem responsável.'),
          });
        }}
      >
        <MenuItem value="">Sem responsável</MenuItem>
        {managers.map((manager) => (
          <MenuItem key={manager.id} value={manager.id}>
            {manager.name}
          </MenuItem>
        ))}
      </TextField>
      {occurrence.permissions.canRequestReply && (
        <FormControlLabel
          sx={{ ml: 0, justifyContent: 'space-between', gap: 2 }}
          labelPlacement="start"
          control={
            <Switch
              checked={occurrence.awaitingRequester}
              disabled={awaiting.isPending}
              onChange={(event) => awaiting.mutate(event.target.checked)}
            />
          }
          label="Depende de resposta do solicitante"
          slotProps={{ typography: { variant: 'body2', fontWeight: 500 } }}
        />
      )}
      <Typography variant="body2" color="text.secondary">
        As alterações são salvas assim que você escolhe.
      </Typography>
      <Snackbar
        open={Boolean(saved)}
        autoHideDuration={3500}
        onClose={() => setSaved(null)}
        message={saved}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
