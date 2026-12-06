import dayjs from 'dayjs';
import type { OccurrenceFilters, OccurrenceStatus } from '../../api/types';

export const OPEN_STATUSES: OccurrenceStatus[] = ['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO'];

type QueueParams = Omit<OccurrenceFilters, 'status'> & { status?: string | OccurrenceStatus[] };

export function queueUrl(params: QueueParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '' || value === null) continue;
    search.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  const query = search.toString();
  return query ? `/ocorrencias?${query}` : '/ocorrencias';
}

export const staleCutoff = () => dayjs().subtract(7, 'day').toISOString();

export function weekRange(week: string) {
  const start = dayjs(week);
  return {
    createdFrom: start.toISOString(),
    createdTo: start.add(7, 'day').subtract(1, 'millisecond').toISOString(),
  };
}
