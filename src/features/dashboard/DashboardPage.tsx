import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Link, Typography, useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';
import dayjs from 'dayjs';
import { useDashboard } from '../../api/hooks';
import { ErrorState, Loading, PageHeader } from '../../components/Feedback';
import { PRIORITIES, PRIORITY, STATUS, STATUSES } from '../../constants/labels';
import { formatHours } from '../../constants/format';
import { font, palette, tokensFor } from '../../theme';
import { QueueSummary } from '../occurrences/QueueSummary';
import { queueUrl, weekRange } from '../occurrences/queueLinks';

interface Drill {
  label: string;
  count: number;
  to: string;
}

function Panel({
  title,
  description,
  drills,
  children,
}: {
  title: string;
  description?: string;
  drills?: Drill[];
  children: React.ReactNode;
}) {
  const visible = drills?.filter((drill) => drill.count > 0) ?? [];
  return (
    <Box
      component="section"
      aria-label={title}
      sx={{ minWidth: 0, pt: 2.5, borderTop: `1px solid ${palette.ruleStrong}` }}
    >
      <Typography variant="h3">{title}</Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {description}
        </Typography>
      )}
      <Box sx={{ mt: 1, '& svg': { cursor: drills ? 'pointer' : 'default' } }}>{children}</Box>
      {visible.length > 0 && (
        <Box
          component="ul"
          aria-label={`Abrir na fila: ${title.toLowerCase()}`}
          sx={{
            listStyle: 'none',
            p: 0,
            m: 0,
            mt: 0.5,
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 2,
            rowGap: 0.5,
            fontSize: 13.5,
          }}
        >
          {visible.map((drill) => (
            <li key={drill.label}>
              <Link component={RouterLink} to={drill.to} sx={{ fontWeight: 500 }}>
                {drill.label}
              </Link>{' '}
              <Box component="span" sx={{ color: 'text.secondary' }}>
                ({drill.count})
              </Box>
            </li>
          ))}
        </Box>
      )}
    </Box>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard();
  const navigate = useNavigate();
  const t = tokensFor(useTheme().palette.mode);

  if (isLoading) return <Loading label="Carregando relatórios" />;
  if (isError || !data) return <ErrorState error={error} onRetry={() => refetch()} />;

  const axisStyle = {
    tickLabelStyle: { fontFamily: font, fontSize: 12, fill: t.graphiteSoft },
  };
  const categories = data.byCategory.filter((category) => category.count > 0);
  const resolutionRate = data.total ? Math.round((data.byStatus.RESOLVIDA / data.total) * 100) : 0;

  const statusDrills = STATUSES.map((status) => ({
    label: STATUS[status].label,
    count: data.byStatus[status],
    to: queueUrl({ status }),
  }));
  const weekDrills = data.weekly.map((w) => ({
    label: `Semana de ${dayjs(w.week).format('DD/MM')}`,
    count: w.opened,
    to: queueUrl({ ...weekRange(w.week), sort: 'createdAt:asc' }),
  }));
  const categoryDrills = categories.map((c) => ({
    label: c.name,
    count: c.count,
    to: queueUrl({ categoryId: c.categoryId }),
  }));
  const priorityDrills = PRIORITIES.map((p) => ({
    label: PRIORITY[p].label,
    count: data.byPriority[p],
    to: queueUrl({ priority: p }),
  }));

  const open = (drills: Drill[]) => (_event: MouseEvent, axis: { dataIndex: number } | null) => {
    const drill = axis ? drills[axis.dataIndex] : undefined;
    if (drill && drill.count > 0) navigate(drill.to);
  };

  return (
    <>
      <PageHeader
        title="Relatórios"
        description={`${data.total} ocorrências registradas, ${resolutionRate}% resolvidas. Tempo médio até resolver: ${formatHours(data.avgResolutionHours)}. Clique em qualquer número ou barra para abrir a fila já filtrada.`}
      />
      <QueueSummary />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
          columnGap: 6,
          rowGap: 4,
        }}
      >
        <Panel
          title="Por status"
          description="Quantas ocorrências estão em cada etapa agora."
          drills={statusDrills}
        >
          <BarChart
            height={240}
            layout="horizontal"
            onAxisClick={open(statusDrills)}
            yAxis={[
              {
                scaleType: 'band',
                data: STATUSES.map((status) => STATUS[status].label),
                colorMap: { type: 'ordinal', colors: STATUSES.map((status) => t.stamp[status]) },
                ...axisStyle,
              },
            ]}
            xAxis={[{ tickMinStep: 1, ...axisStyle }]}
            series={[
              { data: STATUSES.map((status) => data.byStatus[status]), label: 'Ocorrências' },
            ]}
            margin={{ left: 116, right: 16, top: 8, bottom: 28 }}
            slotProps={{ legend: { hidden: true } }}
          />
        </Panel>

        <Panel
          title="Abertas e resolvidas por semana"
          description="Últimas 8 semanas. A semana abre as ocorrências registradas nela."
          drills={weekDrills}
        >
          <LineChart
            height={240}
            onAxisClick={open(weekDrills)}
            xAxis={[
              {
                scaleType: 'point',
                data: data.weekly.map((w) => dayjs(w.week).format('DD/MM')),
                ...axisStyle,
              },
            ]}
            yAxis={[{ tickMinStep: 1, ...axisStyle }]}
            series={[
              {
                data: data.weekly.map((w) => w.opened),
                label: 'Abertas',
                color: t.stamp.ABERTA,
                curve: 'linear',
              },
              {
                data: data.weekly.map((w) => w.resolved),
                label: 'Resolvidas',
                color: t.stamp.RESOLVIDA,
                curve: 'linear',
              },
            ]}
            margin={{ left: 36, right: 16, top: 36, bottom: 28 }}
            slotProps={{
              legend: {
                labelStyle: { fontFamily: font, fontSize: 13, fill: t.graphite },
                itemMarkWidth: 10,
                itemMarkHeight: 10,
              },
            }}
          />
        </Panel>

        <Panel title="Por categoria" drills={categoryDrills}>
          {categories.length === 0 ? (
            <Typography color="text.secondary">Nenhuma ocorrência registrada ainda.</Typography>
          ) : (
            <BarChart
              height={Math.max(160, categories.length * 36)}
              layout="horizontal"
              onAxisClick={open(categoryDrills)}
              yAxis={[{ scaleType: 'band', data: categories.map((c) => c.name), ...axisStyle }]}
              xAxis={[{ tickMinStep: 1, ...axisStyle }]}
              series={[
                {
                  data: categories.map((c) => c.count),
                  label: 'Ocorrências',
                  color: t.graphiteSoft,
                },
              ]}
              margin={{ left: 116, right: 16, top: 8, bottom: 28 }}
              slotProps={{ legend: { hidden: true } }}
            />
          )}
        </Panel>

        <Panel title="Por prioridade" drills={priorityDrills}>
          <BarChart
            height={240}
            onAxisClick={open(priorityDrills)}
            xAxis={[
              {
                scaleType: 'band',
                data: PRIORITIES.map((p) => PRIORITY[p].label),
                colorMap: {
                  type: 'ordinal',
                  colors: [...t.chartMuted, t.graphite, t.urgent],
                },
                ...axisStyle,
              },
            ]}
            yAxis={[{ tickMinStep: 1, ...axisStyle }]}
            series={[{ data: PRIORITIES.map((p) => data.byPriority[p]), label: 'Ocorrências' }]}
            margin={{ left: 36, right: 16, top: 8, bottom: 28 }}
            slotProps={{ legend: { hidden: true } }}
          />
        </Panel>
      </Box>
    </>
  );
}
