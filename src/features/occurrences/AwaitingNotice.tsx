import { Alert, Box, Button, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { useSetAwaiting } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { OccurrenceDetail } from '../../api/types';
import { formatDateTime } from '../../constants/format';
import { palette } from '../../theme';

export const REPLY_FIELD_ID = 'novo-comentario';

export function AwaitingNotice({
  occurrence,
  isRequester,
}: {
  occurrence: OccurrenceDetail;
  isRequester: boolean;
}) {
  const clear = useSetAwaiting(occurrence.id);
  if (!occurrence.awaitingRequester) return null;

  const since = occurrence.awaitingSince ? formatDateTime(occurrence.awaitingSince) : null;
  const manager = occurrence.permissions.canRequestReply;

  const focusReply = () => {
    const field = document.getElementById(REPLY_FIELD_ID);
    field?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    field?.focus({ preventScroll: true });
  };

  return (
    <Box
      role="status"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
        mb: 3,
        px: 2,
        py: 1.5,
        borderLeft: `3px solid ${palette.awaiting}`,
        bgcolor: palette.awaitingTint,
        borderRadius: '0 6px 6px 0',
      }}
    >
      <ForumOutlinedIcon aria-hidden sx={{ color: palette.awaiting }} />
      <Box sx={{ flex: '1 1 280px' }}>
        <Typography sx={{ fontWeight: 600, color: palette.awaiting }}>
          {isRequester
            ? 'A equipe precisa de uma resposta sua para continuar'
            : 'Aguardando resposta do solicitante'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isRequester
            ? 'Leia a última pergunta nos comentários e responda por lá.'
            : `Pedido feito${since ? ` em ${since}` : ''}. A marcação sai sozinha quando ${occurrence.requester.name} comentar.`}
        </Typography>
        {clear.isError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {errorMessage(clear.error)}
          </Alert>
        )}
      </Box>
      {isRequester && (
        <Button variant="contained" onClick={focusReply}>
          Responder
        </Button>
      )}
      {manager && (
        <Button variant="outlined" onClick={() => clear.mutate(false)} disabled={clear.isPending}>
          Não preciso mais da resposta
        </Button>
      )}
    </Box>
  );
}
