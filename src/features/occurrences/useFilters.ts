import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { OccurrenceFilters, Priority } from '../../api/types';

export function useFilters(defaultSize: number) {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<OccurrenceFilters>(
    () => ({
      page: Number(params.get('page') ?? 1),
      size: Number(params.get('size') ?? defaultSize),
      status: params.get('status') ?? '',
      priority: (params.get('priority') ?? '') as Priority | '',
      categoryId: params.get('categoryId') ?? '',
      assigneeId: params.get('assigneeId') ?? '',
      q: params.get('q') ?? '',
      sort: params.get('sort') ?? 'createdAt:desc',
      unassigned: params.get('unassigned') === 'true' ? 'true' : '',
      awaiting: params.get('awaiting') === 'true' ? 'true' : '',
      createdFrom: params.get('createdFrom') ?? '',
      createdTo: params.get('createdTo') ?? '',
    }),
    [params, defaultSize],
  );

  const update = useCallback(
    (changes: Partial<OccurrenceFilters>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === '' || value === undefined || value === null) next.delete(key);
            else next.set(key, String(value));
          });
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const clear = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const active = Boolean(
    filters.status ||
    filters.priority ||
    filters.categoryId ||
    filters.assigneeId ||
    filters.q ||
    filters.unassigned ||
    filters.awaiting ||
    filters.createdFrom ||
    filters.createdTo,
  );

  return { filters, update, clear, active };
}
