import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { useChangeStatus } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { OccurrenceStatus } from '../../api/types';
import { STATUS } from '../../constants/labels';

interface Props {
  occurrenceId: string;
  allowed: OccurrenceStatus[];
  onChanged?: (status: OccurrenceStatus) => void;
}

export function StatusActions({ occurrenceId, allowed, onChanged }: Props) {
  const [target, setTarget] = useState<OccurrenceStatus | null>(null);
  const [note, setNote] = useState('');
  const [solution, setSolution] = useState('');
  const [touched, setTouched] = useState(false);
  const change = useChangeStatus(occurrenceId);

  if (allowed.length === 0) return null;

  const noteRequired = target === 'CANCELADA';
  const solutionRequired = target === 'RESOLVIDA';
  const noteError = touched && noteRequired && !note.trim();
  const solutionError = touched && solutionRequired && !solution.trim();

  const open = (status: OccurrenceStatus) => {
    change.reset();
    setTarget(status);
    setNote('');
    setSolution('');
    setTouched(false);
  };

  const close = () => setTarget(null);

  const confirm = async () => {
    setTouched(true);
    if (!target || (noteRequired && !note.trim()) || (solutionRequired && !solution.trim())) return;
    try {
      await change.mutateAsync({
        status: target,
        ...(note.trim() ? { note: note.trim() } : {}),
        ...(solutionRequired ? { solution: solution.trim() } : {}),
      });
      onChanged?.(target);
      close();
    } catch {
      return;
    }
  };

  const advance = allowed.filter((status) => status !== 'CANCELADA');

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
        {advance.map((status) => (
          <Button key={status} variant="contained" onClick={() => open(status)}>
            {STATUS[status].action}
          </Button>
        ))}
        {allowed.includes('CANCELADA') && (
          <Button
            color="error"
            variant="text"
            onClick={() => open('CANCELADA')}
            sx={{ ml: -1.25, px: 1.25 }}
          >
            {STATUS.CANCELADA.action}
          </Button>
        )}
      </Box>

      <Dialog open={target !== null} onClose={close} fullWidth maxWidth="sm">
        {target && (
          <>
            <DialogTitle>{STATUS[target].action}</DialogTitle>
            <DialogContent>
              <Stack spacing={2.5} sx={{ pt: 1 }}>
                {change.isError && <Alert severity="error">{errorMessage(change.error)}</Alert>}
                {solutionRequired && (
                  <TextField
                    label="Solução aplicada"
                    multiline
                    minRows={3}
                    autoFocus
                    value={solution}
                    onChange={(event) => setSolution(event.target.value)}
                    error={solutionError}
                    helperText={
                      solutionError
                        ? 'Descreva o que foi feito para resolver'
                        : 'O solicitante vai ver este texto.'
                    }
                  />
                )}
                <TextField
                  label={noteRequired ? 'Motivo do cancelamento' : 'Observação (opcional)'}
                  multiline
                  minRows={2}
                  autoFocus={!solutionRequired}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  error={noteError}
                  helperText={
                    noteError ? 'Informe o motivo do cancelamento' : 'Fica registrada no histórico.'
                  }
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={close}>Voltar</Button>
              <Button
                variant="contained"
                color={target === 'CANCELADA' ? 'error' : 'primary'}
                onClick={confirm}
                disabled={change.isPending}
              >
                {change.isPending
                  ? 'Salvando…'
                  : `Confirmar: ${STATUS[target].label.toLowerCase()}`}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}
