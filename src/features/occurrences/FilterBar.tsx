import { useEffect, useState } from 'react';
import { Box, Button, Chip, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useCategories, useManagers } from '../../api/hooks';
import type { OccurrenceFilters, OccurrenceStatus } from '../../api/types';
import { PRIORITIES, PRIORITY, STATUS, STATUSES } from '../../constants/labels';
import { formatDate } from '../../constants/format';
import { palette } from '../../theme';

interface Props {
  filters: OccurrenceFilters;
  onChange: (changes: Partial<OccurrenceFilters>) => void;
  onClear: () => void;
  active: boolean;
  manager: boolean;
}

const isStatus = (value: string): value is OccurrenceStatus =>
  (STATUSES as string[]).includes(value);

function periodLabel(from?: string, to?: string) {
  if (from && to) return `Abertas entre ${formatDate(from)} e ${formatDate(to)}`;
  if (from) return `Abertas desde ${formatDate(from)}`;
  return `Abertas até ${formatDate(to!)}`;
}

export function FilterBar({ filters, onChange, onClear, active, manager }: Props) {
  const { data: categories = [] } = useCategories();
  const { data: managers = [] } = useManagers(manager);
  const [search, setSearch] = useState(filters.q ?? '');

  useEffect(() => setSearch(filters.q ?? ''), [filters.q]);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (search !== (filters.q ?? '')) onChange({ q: search.trim() });
    }, 350);
    return () => clearTimeout(handle);
  }, [search, filters.q, onChange]);

  const statusList = (filters.status ?? '').split(',').filter(isStatus);
  const multiStatus = statusList.length > 1;

  const select = (
    label: string,
    key: keyof OccurrenceFilters,
    options: { value: string; label: string }[],
    value = filters[key] ?? '',
  ) => (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={(event) => onChange({ [key]: event.target.value })}
      sx={{ minWidth: 160 }}
      fullWidth={false}
    >
      <MenuItem value="">Todos</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );

  const toggle = (label: string, key: 'awaiting' | 'unassigned') => {
    const on = filters[key] === 'true';
    return (
      <Chip
        label={label}
        clickable
        aria-pressed={on}
        variant={on ? 'filled' : 'outlined'}
        color={on ? 'primary' : 'default'}
        onClick={() => onChange({ [key]: on ? '' : 'true' })}
        sx={{ fontWeight: 600, borderColor: on ? undefined : palette.ruleStrong }}
      />
    );
  };

  const period = filters.createdFrom || filters.createdTo;

  return (
    <Box role="search" sx={{ mb: 2.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Buscar por título, descrição ou local"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          inputProps={{ 'aria-label': 'Buscar ocorrências' }}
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
        {select(
          'Status',
          'status',
          STATUSES.map((status) => ({ value: status, label: STATUS[status].label })),
          multiStatus ? '' : (statusList[0] ?? ''),
        )}
        {select(
          'Prioridade',
          'priority',
          PRIORITIES.map((priority) => ({ value: priority, label: PRIORITY[priority].label })),
        )}
        {select(
          'Categoria',
          'categoryId',
          categories.map((category) => ({ value: category.id, label: category.name })),
        )}
        {manager &&
          filters.unassigned !== 'true' &&
          select(
            'Responsável',
            'assigneeId',
            managers.map((user) => ({ value: user.id, label: user.name })),
          )}
        {active && (
          <Button onClick={onClear} size="small">
            Limpar filtros
          </Button>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 1.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
          Mostrar só:
        </Typography>
        {toggle(manager ? 'Aguardando solicitante' : 'Esperando minha resposta', 'awaiting')}
        {manager && toggle('Sem responsável', 'unassigned')}
        {multiStatus && (
          <Chip
            size="small"
            label={`Status: ${statusList.map((s) => STATUS[s].label).join(', ')}`}
            onDelete={() => onChange({ status: '' })}
          />
        )}
        {period && (
          <Chip
            size="small"
            label={periodLabel(filters.createdFrom, filters.createdTo)}
            onDelete={() => onChange({ createdFrom: '', createdTo: '' })}
          />
        )}
      </Box>
    </Box>
  );
}
