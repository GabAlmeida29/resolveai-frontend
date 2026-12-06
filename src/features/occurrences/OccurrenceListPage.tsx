import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Link,
  List,
  ListItemButton,
  Pagination,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid';
import { ptBR } from '@mui/x-data-grid/locales';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../../auth/AuthContext';
import { useOccurrences } from '../../api/hooks';
import type { OccurrenceListItem } from '../../api/types';
import { EmptyState, ErrorState, Loading, PageHeader } from '../../components/Feedback';
import { PriorityMark, StatusChip } from '../../components/StatusChip';
import { AwaitingTag } from '../../components/AwaitingTag';
import { formatDate, fromNow } from '../../constants/format';
import { palette } from '../../theme';
import { FilterBar } from './FilterBar';
import { QueueSummary } from './QueueSummary';
import { useFilters } from './useFilters';

const serial = { color: palette.serial, fontWeight: 600, fontSize: 13, letterSpacing: '0.02em' };

const columns: GridColDef<OccurrenceListItem>[] = [
  {
    field: 'protocol',
    headerName: 'Protocolo',
    width: 150,
    sortable: false,
    renderCell: ({ row }) => <Box sx={serial}>{row.protocol}</Box>,
  },
  {
    field: 'title',
    headerName: 'Ocorrência',
    flex: 2,
    minWidth: 240,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.25, lineHeight: 1.4 }}>
        <Link
          component={RouterLink}
          to={`/ocorrencias/${row.id}`}
          sx={{ fontWeight: 600, color: 'text.primary' }}
        >
          {row.title}
        </Link>
        <Typography variant="body2" color="text.secondary">
          {row.category.name}, {row.locationText}
        </Typography>
        {row.awaitingRequester && (
          <Box sx={{ mt: 0.5 }}>
            <AwaitingTag />
          </Box>
        )}
      </Box>
    ),
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 150,
    renderCell: ({ row }) => <StatusChip status={row.status} size="small" seed={row.id} />,
  },
  {
    field: 'priority',
    headerName: 'Prioridade',
    width: 124,
    renderCell: ({ row }) => <PriorityMark priority={row.priority} />,
  },
  {
    field: 'assignee',
    headerName: 'Responsável',
    width: 150,
    sortable: false,
    renderCell: ({ row }) =>
      row.assignee ? (
        row.assignee.name
      ) : (
        <Box component="span" sx={{ color: palette.serial, fontWeight: 500 }}>
          Sem responsável
        </Box>
      ),
  },
  {
    field: 'createdAt',
    headerName: 'Aberta em',
    width: 124,
    valueFormatter: (value: string) => formatDate(value),
  },
];

function RowList({ rows, manager }: { rows: OccurrenceListItem[]; manager: boolean }) {
  return (
    <List disablePadding sx={{ borderTop: `1px solid ${palette.ruleStrong}` }}>
      {rows.map((row) => (
        <ListItemButton
          key={row.id}
          divider
          component={RouterLink}
          to={`/ocorrencias/${row.id}`}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '96px 1fr auto' },
            alignItems: 'center',
            gap: { xs: 0.5, sm: 2 },
            py: 1.75,
            px: { xs: 0, sm: 1 },
            '&:hover': { bgcolor: palette.sheet },
          }}
        >
          <Box sx={serial}>{row.protocol}</Box>
          <Box>
            <Typography sx={{ fontWeight: 600 }}>{row.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.category.name}, {row.locationText}. Aberta {fromNow(row.createdAt)}.
            </Typography>
            {row.awaitingRequester && (
              <Box sx={{ mt: 0.75 }}>
                <AwaitingTag forRequester={!manager} />
              </Box>
            )}
            {manager && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 0.75, fontSize: 13.5 }}>
                <PriorityMark priority={row.priority} />
                <Box
                  component="span"
                  sx={{ color: row.assignee ? 'text.secondary' : palette.serial }}
                >
                  {row.assignee?.name ?? 'Sem responsável'}
                </Box>
              </Box>
            )}
          </Box>
          <Box sx={{ justifySelf: { sm: 'end' } }}>
            <StatusChip status={row.status} size="small" seed={row.id} />
          </Box>
        </ListItemButton>
      ))}
    </List>
  );
}

export function OccurrenceListPage() {
  const { user } = useAuth();
  const manager = user?.role === 'GESTOR';
  const navigate = useNavigate();
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });
  const grid = manager && wide;
  const { filters, update, clear, active } = useFilters(manager ? 25 : 10);
  const { data, isLoading, isError, error, refetch, isFetching } = useOccurrences(filters);

  const sortModel: GridSortModel = (() => {
    const [field, sort] = (filters.sort ?? 'createdAt:desc').split(':');
    return [{ field, sort: sort as 'asc' | 'desc' }];
  })();

  const newButton = (
    <Button
      component={RouterLink}
      to="/ocorrencias/nova"
      variant="contained"
      startIcon={<AddIcon />}
    >
      Registrar ocorrência
    </Button>
  );

  return (
    <>
      <PageHeader
        title={manager ? 'Fila de ocorrências' : 'Minhas ocorrências'}
        description={
          manager
            ? 'O que chegou, o que está parado e quem está cuidando de cada ocorrência.'
            : 'Tudo o que você registrou, com o andamento de cada uma.'
        }
      />
      {manager && <QueueSummary />}
      <FilterBar
        filters={filters}
        onChange={update}
        onClear={clear}
        active={active}
        manager={manager}
      />

      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {isLoading && <Loading label="Carregando ocorrências" />}

      {data && data.meta.total === 0 && (
        <EmptyState
          title={active ? 'Nenhuma ocorrência com esses filtros' : 'Nenhuma ocorrência ainda'}
          description={
            active
              ? 'Ajuste ou limpe os filtros para ver mais resultados.'
              : 'Quando algo precisar de conserto, registre aqui e acompanhe cada etapa até a solução.'
          }
          action={active ? <Button onClick={clear}>Limpar filtros</Button> : newButton}
        />
      )}

      {data && data.meta.total > 0 && grid && (
        <DataGrid
          rows={data.data}
          columns={columns}
          rowCount={data.meta.total}
          loading={isFetching}
          paginationMode="server"
          sortingMode="server"
          paginationModel={{ page: (filters.page ?? 1) - 1, pageSize: filters.size ?? 25 }}
          onPaginationModelChange={(model) =>
            update({ page: model.page + 1, size: model.pageSize })
          }
          pageSizeOptions={[10, 25, 50]}
          sortModel={sortModel}
          onSortModelChange={(model) =>
            update({ sort: model[0] ? `${model[0].field}:${model[0].sort}` : 'createdAt:desc' })
          }
          getRowHeight={() => 'auto'}
          disableColumnMenu
          disableRowSelectionOnClick
          onRowClick={({ row }, event) => {
            if ((event.target as HTMLElement).closest('a')) return;
            navigate(`/ocorrencias/${row.id}`);
          }}
          onCellKeyDown={({ row }, event) => {
            if (event.key === 'Enter') navigate(`/ocorrencias/${row.id}`);
          }}
          localeText={ptBR.components.MuiDataGrid.defaultProps.localeText}
          autoHeight
          sx={{
            '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
            '& .MuiDataGrid-row': { cursor: 'pointer' },
          }}
        />
      )}

      {data && data.meta.total > 0 && !grid && (
        <>
          <RowList rows={data.data} manager={manager} />
          {data.meta.totalPages > 1 && (
            <Pagination
              sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}
              count={data.meta.totalPages}
              page={filters.page ?? 1}
              onChange={(_event, page) => update({ page })}
            />
          )}
        </>
      )}
    </>
  );
}
