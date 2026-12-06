import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Pagination,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import SearchIcon from '@mui/icons-material/Search';
import { useSetUserActive, useUsers } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { ManagedUser, UserFilters } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { EmptyState, ErrorState, Loading, PageHeader } from '../../components/Feedback';
import { ROLE } from '../../constants/labels';
import { formatDate } from '../../constants/format';
import { palette } from '../../theme';
import { UserDialog } from './UserDialog';

const PAGE_SIZE = 20;

export function PeoplePage() {
  const { user: me } = useAuth();
  const [filters, setFilters] = useState<UserFilters>({
    page: 1,
    size: PAGE_SIZE,
    q: '',
    role: '',
    active: '',
  });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [toggling, setToggling] = useState<ManagedUser | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { data, isLoading, isError, error, refetch } = useUsers(filters);
  const setActive = useSetUserActive();

  useEffect(() => {
    const handle = setTimeout(() => {
      setFilters((current) =>
        current.q === search.trim() ? current : { ...current, q: search.trim(), page: 1 },
      );
    }, 350);
    return () => clearTimeout(handle);
  }, [search]);

  const change = (changes: Partial<UserFilters>) =>
    setFilters((current) => ({ ...current, ...changes, page: 1 }));
  const filtered = Boolean(filters.q || filters.role || filters.active);

  const confirmToggle = async () => {
    if (!toggling) return;
    try {
      const updated = await setActive.mutateAsync({ id: toggling.id, active: !toggling.active });
      setNotice(
        updated.active
          ? `${updated.name} pode entrar de novo.`
          : `${updated.name} foi desativado e perdeu o acesso.`,
      );
      setToggling(null);
    } catch {
      return;
    }
  };

  return (
    <>
      <PageHeader
        title="Pessoas"
        description="Quem pode registrar ocorrências e quem atende a fila. Desativar tira o acesso na hora, sem apagar o histórico."
        action={
          <Button
            variant="contained"
            startIcon={<PersonAddAlt1OutlinedIcon />}
            onClick={() => setCreating(true)}
          >
            Cadastrar pessoa
          </Button>
        }
      />

      <Box role="search" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2.5 }}>
        <TextField
          size="small"
          placeholder="Buscar por nome ou e-mail"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          inputProps={{ 'aria-label': 'Buscar pessoas' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ flex: '1 1 260px', maxWidth: 380 }}
          fullWidth={false}
        />
        <TextField
          select
          size="small"
          label="Perfil"
          value={filters.role}
          onChange={(event) => change({ role: event.target.value as UserFilters['role'] })}
          sx={{ minWidth: 160 }}
          fullWidth={false}
        >
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="SOLICITANTE">Solicitantes</MenuItem>
          <MenuItem value="GESTOR">Gestores</MenuItem>
        </TextField>
        <TextField
          select
          size="small"
          label="Situação"
          value={filters.active}
          onChange={(event) => change({ active: event.target.value as UserFilters['active'] })}
          sx={{ minWidth: 160 }}
          fullWidth={false}
        >
          <MenuItem value="">Todas</MenuItem>
          <MenuItem value="true">Ativas</MenuItem>
          <MenuItem value="false">Desativadas</MenuItem>
        </TextField>
      </Box>

      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {isLoading && <Loading label="Carregando pessoas" />}

      {data && data.meta.total === 0 && (
        <EmptyState
          title={filtered ? 'Ninguém encontrado com esses filtros' : 'Nenhuma pessoa cadastrada'}
          description={
            filtered
              ? 'Ajuste a busca ou os filtros.'
              : 'Cadastre solicitantes e gestores para começar.'
          }
        />
      )}

      {data && data.meta.total > 0 && (
        <>
          <TableContainer sx={{ borderTop: `1px solid ${palette.ruleStrong}` }}>
            <Table size="small" aria-label="Pessoas cadastradas" sx={{ minWidth: 640 }}>
              <TableHead>
                <TableRow>
                  {['Nome', 'Perfil', 'Situação', 'Cadastro', ''].map((label, index) => (
                    <TableCell
                      key={index}
                      align={index === 4 ? 'right' : 'left'}
                      sx={{
                        fontWeight: 600,
                        color: 'text.secondary',
                        fontSize: 13,
                        borderColor: palette.ruleStrong,
                      }}
                    >
                      {label || (
                        <Box component="span" sx={visuallyHidden}>
                          Ações
                        </Box>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.data.map((person) => {
                  const self = person.id === me?.id;
                  return (
                    <TableRow
                      key={person.id}
                      sx={{
                        '& td': { borderColor: palette.rule, py: 1.25 },
                        opacity: person.active ? 1 : 0.62,
                      }}
                    >
                      <TableCell>
                        <Typography sx={{ fontWeight: 600 }}>
                          {person.name}
                          {self && (
                            <Box component="span" sx={{ fontWeight: 400, color: 'text.secondary' }}>
                              {' '}
                              (você)
                            </Box>
                          )}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {person.email}
                        </Typography>
                      </TableCell>
                      <TableCell>{ROLE[person.role]}</TableCell>
                      <TableCell>
                        <Box
                          component="span"
                          sx={{
                            color: person.active ? 'text.primary' : palette.serial,
                            fontWeight: 500,
                          }}
                        >
                          {person.active ? 'Ativa' : 'Desativada'}
                        </Box>
                        {person.active && person.mustChangePassword && (
                          <Typography variant="body2" color="text.secondary">
                            Aguardando primeiro acesso
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(person.createdAt)}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Button
                          size="small"
                          onClick={() => setEditing(person)}
                          aria-label={`Editar ${person.name}`}
                        >
                          Editar
                        </Button>
                        {!self && (
                          <Button
                            size="small"
                            color={person.active ? 'error' : 'primary'}
                            onClick={() => setToggling(person)}
                            aria-label={`${person.active ? 'Desativar' : 'Reativar'} ${person.name}`}
                          >
                            {person.active ? 'Desativar' : 'Reativar'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          {data.meta.totalPages > 1 && (
            <Pagination
              sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}
              count={data.meta.totalPages}
              page={filters.page ?? 1}
              onChange={(_event, page) => setFilters((current) => ({ ...current, page }))}
            />
          )}
        </>
      )}

      <UserDialog
        open={creating || Boolean(editing)}
        person={editing}
        isSelf={editing?.id === me?.id}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={setNotice}
      />

      <Dialog open={Boolean(toggling)} onClose={() => setToggling(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          {toggling?.active ? `Desativar ${toggling?.name}?` : `Reativar ${toggling?.name}?`}
        </DialogTitle>
        <DialogContent>
          {setActive.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage(setActive.error)}
            </Alert>
          )}
          <DialogContentText>
            {toggling?.active
              ? `A pessoa perde o acesso imediatamente e não consegue mais entrar. Tudo o que ela registrou continua no histórico.${
                  toggling.role === 'GESTOR'
                    ? ' As ocorrências abertas sob responsabilidade dela ficam sem responsável.'
                    : ''
                }`
              : 'A pessoa volta a entrar com o mesmo e-mail e senha de antes.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setToggling(null)}>Voltar</Button>
          <Button
            variant="contained"
            color={toggling?.active ? 'error' : 'primary'}
            onClick={confirmToggle}
            disabled={setActive.isPending}
          >
            {toggling?.active ? 'Desativar' : 'Reativar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={5000}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;
