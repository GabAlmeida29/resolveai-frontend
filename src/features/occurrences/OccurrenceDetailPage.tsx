import { useState } from 'react';
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom';
import { Alert, Box, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useHistory, useOccurrence } from '../../api/hooks';
import { useAuth } from '../../auth/AuthContext';
import { errorCode } from '../../api/client';
import type { OccurrenceStatus } from '../../api/types';
import { EmptyState, ErrorState, Loading } from '../../components/Feedback';
import { OccurrenceImage } from '../../components/OccurrenceImage';
import { PriorityMark, StatusChip } from '../../components/StatusChip';
import { StatusLine } from '../../components/StatusLine';
import { formatDateTime, fromNow } from '../../constants/format';
import { PRIORITY_GUIDE } from '../../constants/labels';
import { palette } from '../../theme';
import { ActivityLog } from './ActivityLog';
import { AwaitingNotice } from './AwaitingNotice';
import { CommentsSection } from './CommentsSection';
import { ManagerControls } from './ManagerControls';
import { RatingSection } from './RatingSection';
import { StatusActions } from './StatusActions';

function Fact({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <Box sx={{ minWidth: 0, py: 1.5, pr: 2, borderBottom: `1px solid ${palette.rule}` }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ mt: 0.5, fontWeight: 600, overflowWrap: 'anywhere' }}>{children}</Box>
      {hint && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

export function OccurrenceDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const created = (location.state as { created?: boolean } | null)?.created;
  const { data: occurrence, isLoading, isError, error, refetch } = useOccurrence(id);
  const { data: history = [] } = useHistory(id);
  const [fresh, setFresh] = useState<OccurrenceStatus | null>(null);

  const back = (
    <Button
      component={RouterLink}
      to="/ocorrencias"
      startIcon={<ArrowBackIcon />}
      sx={{ mb: 2, ml: -1.5 }}
    >
      Voltar para a lista
    </Button>
  );

  if (isLoading) return <Loading label="Carregando ocorrência" />;
  if (isError || !occurrence) {
    return (
      <>
        {back}
        {errorCode(error) === 'NOT_FOUND' ? (
          <EmptyState
            title="Ocorrência não encontrada"
            description="Ela pode ter sido removida ou pertencer a outra pessoa."
          />
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} />
        )}
      </>
    );
  }

  const { permissions } = occurrence;
  const showActions = permissions.allowedTransitions.length > 0;
  const isRequester = user?.id === occurrence.requester.id;

  return (
    <>
      {back}
      {created && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Ocorrência registrada. Você pode acompanhar cada etapa por aqui.
        </Alert>
      )}

      <Box
        component="header"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
          alignItems: 'start',
          columnGap: 4,
          rowGap: 2,
          pb: 3,
          mb: 3,
          borderBottom: `1px solid ${palette.ruleStrong}`,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ textWrap: 'balance' }}>
            {occurrence.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            {occurrence.category.name}, {occurrence.locationText}. Registrada por{' '}
            {occurrence.requester.name} em {formatDateTime(occurrence.createdAt)}.
          </Typography>
        </Box>
        <Box
          sx={{
            gridRow: { sm: 'span 2' },
            display: 'flex',
            flexDirection: { xs: 'row', sm: 'column' },
            alignItems: { xs: 'center', sm: 'flex-end' },
            gap: 2,
          }}
        >
          <Typography
            component="p"
            aria-label={`Protocolo ${occurrence.protocol}`}
            sx={{
              color: palette.serial,
              fontWeight: 600,
              fontSize: 20,
              letterSpacing: '0.04em',
              lineHeight: 1,
            }}
          >
            <Box
              component="span"
              sx={{ fontSize: 13, fontWeight: 500, letterSpacing: 0, mr: 0.75 }}
            >
              Nº
            </Box>
            {occurrence.protocol}
          </Typography>
        </Box>
      </Box>

      <Box
        component="section"
        aria-label="Resumo da ocorrência"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
          columnGap: 3,
          mb: 3,
        }}
      >
        <Fact label="Status">
          <StatusChip status={occurrence.status} />
        </Fact>
        <Fact label="Prioridade" hint={PRIORITY_GUIDE[occurrence.priority].summary}>
          <PriorityMark priority={occurrence.priority} />
        </Fact>
        <Fact label="Responsável">
          {occurrence.assignee?.name ?? (
            <Box component="span" sx={{ color: palette.serial }}>
              Ainda sem responsável
            </Box>
          )}
        </Fact>
        <Fact
          label={occurrence.resolvedAt ? 'Resolvida em' : 'Última atualização'}
          hint={occurrence.resolvedAt ? undefined : fromNow(occurrence.updatedAt)}
        >
          {formatDateTime(occurrence.resolvedAt ?? occurrence.updatedAt)}
        </Fact>
      </Box>

      <AwaitingNotice occurrence={occurrence} isRequester={isRequester} />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 380px' },
          gap: { xs: 4, lg: 6 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: 'grid', gap: 4, minWidth: 0 }}>
          <Box component="section" aria-labelledby="descricao">
            <Typography variant="h3" id="descricao" sx={{ mb: 1 }}>
              Descrição
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap', maxWidth: '70ch' }}>
              {occurrence.description}
            </Typography>
          </Box>

          {occurrence.solution && (
            <Box component="section" aria-labelledby="solucao">
              <Typography variant="h3" id="solucao" sx={{ mb: 1, color: palette.stamp.RESOLVIDA }}>
                Solução aplicada
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', maxWidth: '70ch' }}>
                {occurrence.solution}
              </Typography>
            </Box>
          )}

          {occurrence.hasImage && (
            <Box component="section" aria-labelledby="foto">
              <Typography variant="h3" id="foto">
                {isRequester
                  ? 'Sua foto do problema'
                  : `Foto enviada por ${occurrence.requester.name.split(' ')[0]}`}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Registrada junto com a ocorrência. Toque na imagem para ver em tamanho maior.
              </Typography>
              <OccurrenceImage id={occurrence.id} alt={`Foto da ocorrência: ${occurrence.title}`} />
            </Box>
          )}

          <RatingSection occurrence={occurrence} />
          <CommentsSection
            occurrenceId={occurrence.id}
            canComment={permissions.canComment}
            canRequestReply={permissions.canRequestReply && !occurrence.awaitingRequester}
            replyExpected={isRequester && occurrence.awaitingRequester}
          />
        </Box>

        <Box component="aside" sx={{ display: 'grid', gap: 4, order: { xs: -1, lg: 0 } }}>
          {(showActions || permissions.canManage) && (
            <Box
              component="section"
              aria-labelledby="atendimento"
              sx={{ pt: 2.5, borderTop: `2px solid ${palette.graphite}` }}
            >
              <Typography variant="h3" id="atendimento" sx={{ mb: 2 }}>
                {permissions.canManage ? 'Atendimento' : 'Ações'}
              </Typography>
              <Box sx={{ display: 'grid', gap: 2.5 }}>
                {permissions.canManage && <ManagerControls occurrence={occurrence} />}
                {showActions && (
                  <StatusActions
                    occurrenceId={occurrence.id}
                    allowed={permissions.allowedTransitions}
                    onChanged={setFresh}
                  />
                )}
              </Box>
            </Box>
          )}

          <Box component="section" aria-labelledby="andamento">
            <Typography
              variant="h3"
              id="andamento"
              sx={{ mb: 0.5, pt: 2.5, borderTop: `2px solid ${palette.graphite}` }}
            >
              Andamento
            </Typography>
            <StatusLine status={occurrence.status} history={history} freshStatus={fresh} />
          </Box>

          <ActivityLog occurrenceId={occurrence.id} requesterId={occurrence.requester.id} />
        </Box>
      </Box>
    </>
  );
}
