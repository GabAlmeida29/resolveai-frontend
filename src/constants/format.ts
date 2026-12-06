import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/pt-br';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

export const formatDateTime = (value: string) => dayjs(value).format('DD/MM/YYYY [às] HH:mm');
export const formatDate = (value: string) => dayjs(value).format('DD/MM/YYYY');
export const fromNow = (value: string) => dayjs(value).fromNow();

export function formatHours(hours: number | null) {
  if (hours === null) return '—';
  if (hours < 24) return `${hours.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`;
  return `${(hours / 24).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias`;
}
