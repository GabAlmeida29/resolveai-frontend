import { Box, Dialog, DialogContent, DialogTitle, Skeleton, Typography } from '@mui/material';
import { useOccurrence, useOccurrences } from '../../api/hooks';
import { formatDateTime } from '../../constants/format';
import { palette } from '../../theme';
import { RatingForm } from './RatingSection';

const PENDING = { pendingRating: 'true', size: 1, page: 1 } as const;

export function PendingRatingGate() {
  const { data } = useOccurrences(PENDING);
  const pending = data?.data[0];
  const total = data?.meta.total ?? 0;
  const { data: detail } = useOccurrence(pending?.id ?? '', { enabled: Boolean(pending) });

  if (!pending) return null;

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      disableEscapeKeyDown
      aria-labelledby="avaliacao-obrigatoria"
      aria-describedby="avaliacao-obrigatoria-texto"
    >
      <DialogTitle id="avaliacao-obrigatoria">Avalie o atendimento para continuar</DialogTitle>
      <DialogContent>
        <Typography id="avaliacao-obrigatoria-texto" color="text.secondary" sx={{ mb: 2.5 }}>
          {total > 1
            ? `Você tem ${total} ocorrências resolvidas esperando avaliação. Leva poucos segundos cada.`
            : 'Sua ocorrência foi resolvida. Conte como foi para liberar o sistema.'}
        </Typography>

        <Box sx={{ pl: 2, py: 1.25, mb: 2.5, borderLeft: `3px solid ${palette.stamp.RESOLVIDA}` }}>
          <Typography variant="body2" sx={{ color: palette.serial, fontWeight: 700 }}>
            {pending.protocol}
          </Typography>
          <Typography sx={{ fontWeight: 600 }}>{pending.title}</Typography>
          {detail ? (
            <>
              {detail.solution && (
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  Solução: {detail.solution}
                </Typography>
              )}
              {detail.resolvedAt && (
                <Typography variant="body2" color="text.secondary">
                  Resolvida em {formatDateTime(detail.resolvedAt)}
                </Typography>
              )}
            </>
          ) : (
            <Skeleton width="60%" />
          )}
        </Box>

        <RatingForm key={pending.id} occurrenceId={pending.id} autoFocus />
      </DialogContent>
    </Dialog>
  );
}
