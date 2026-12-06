import { Link as RouterLink } from 'react-router-dom';
import { Box, Skeleton, Typography } from '@mui/material';
import { useDashboard } from '../../api/hooks';
import { formatHours } from '../../constants/format';
import { palette } from '../../theme';
import { OPEN_STATUSES, queueUrl, staleCutoff } from './queueLinks';

interface Figure {
  label: string;
  value: string;
  note?: string;
  alert?: boolean;
  to?: string;
}

export function QueueSummary() {
  const { data, isLoading, isError } = useDashboard();
  if (isError) return null;

  const figures: Figure[] = data
    ? [
        {
          label: 'Em aberto',
          value: String(data.open),
          note: `de ${data.total} registradas`,
          to: queueUrl({ status: OPEN_STATUSES }),
        },
        {
          label: 'Sem responsável',
          value: String(data.unassignedOpen),
          note: data.unassignedOpen ? 'precisam de alguém' : 'todas atribuídas',
          alert: data.unassignedOpen > 0,
          to: queueUrl({ status: OPEN_STATUSES, unassigned: 'true' }),
        },
        {
          label: 'Paradas há mais de 7 dias',
          value: String(data.openOlderThan7Days),
          note: data.openOlderThan7Days ? 'revise o andamento' : 'nenhuma atrasada',
          alert: data.openOlderThan7Days > 0,
          to: queueUrl({ status: OPEN_STATUSES, createdTo: staleCutoff(), sort: 'createdAt:asc' }),
        },
        {
          label: 'Aguardando solicitante',
          value: String(data.awaitingRequester),
          note: data.awaitingRequester ? 'dependem de resposta' : 'nada pendente',
          to: queueUrl({ awaiting: 'true' }),
        },
        {
          label: 'Tempo médio até resolver',
          value: formatHours(data.avgResolutionHours),
          to: queueUrl({ status: 'RESOLVIDA' }),
        },
        {
          label: 'Satisfação',
          value: data.avgRating === null ? '—' : `${data.avgRating.toLocaleString('pt-BR')} / 5`,
          note: data.ratingsCount ? `${data.ratingsCount} avaliações` : 'sem avaliações',
        },
      ]
    : [];

  return (
    <Box
      component="section"
      aria-label="Resumo da fila"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' },
        borderTop: `1px solid ${palette.ruleStrong}`,
        borderBottom: `1px solid ${palette.rule}`,
        mb: 3,
      }}
    >
      {(isLoading ? Array.from({ length: 6 }, () => null) : figures).map((figure, index) => (
        <Box
          key={figure?.label ?? index}
          {...(figure?.to
            ? {
                component: RouterLink,
                to: figure.to,
                'aria-label': `${figure.label}: ${figure.value}. Ver na fila`,
              }
            : {})}
          sx={{
            display: 'block',
            color: 'inherit',
            textDecoration: 'none',
            ...(figure?.to && {
              '&:hover .figure-value': { textDecoration: 'underline', textUnderlineOffset: '4px' },
              '&:hover': { bgcolor: palette.sheet },
              '&:focus-visible': { outline: `2px solid ${palette.ink}`, outlineOffset: -2 },
            }),
            py: 1.75,
            px: { xs: 1.5, lg: 2.25 },
            ...(index === 0 && { pl: { lg: 0 } }),
            borderLeft: { lg: index === 0 ? 'none' : `1px solid ${palette.rule}` },
          }}
        >
          {figure ? (
            <>
              <Typography variant="body2" color="text.secondary">
                {figure.label}
              </Typography>
              <Typography
                className="figure-value"
                sx={{
                  fontSize: 26,
                  fontWeight: 600,
                  letterSpacing: '-0.01em',
                  lineHeight: 1.25,
                  color: figure.alert ? palette.serial : 'text.primary',
                }}
              >
                {figure.value}
              </Typography>
              {figure.note && (
                <Typography
                  variant="body2"
                  sx={{ color: figure.alert ? palette.serial : 'text.secondary' }}
                >
                  {figure.note}
                </Typography>
              )}
            </>
          ) : (
            <Skeleton height={64} />
          )}
        </Box>
      ))}
    </Box>
  );
}
