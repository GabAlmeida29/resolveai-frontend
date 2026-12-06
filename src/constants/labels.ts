import type { OccurrenceStatus, Priority, Role } from '../api/types';
import { palette } from '../theme';

export const STATUS_ORDER: OccurrenceStatus[] = [
  'ABERTA',
  'EM_ANALISE',
  'EM_ATENDIMENTO',
  'RESOLVIDA',
];

export const STATUS: Record<OccurrenceStatus, { label: string; action: string; ink: string }> = {
  ABERTA: { label: 'Aberta', action: 'Reabrir', ink: palette.stamp.ABERTA },
  EM_ANALISE: { label: 'Em análise', action: 'Iniciar análise', ink: palette.stamp.EM_ANALISE },
  EM_ATENDIMENTO: {
    label: 'Em atendimento',
    action: 'Iniciar atendimento',
    ink: palette.stamp.EM_ATENDIMENTO,
  },
  RESOLVIDA: { label: 'Resolvida', action: 'Marcar como resolvida', ink: palette.stamp.RESOLVIDA },
  CANCELADA: { label: 'Cancelada', action: 'Cancelar ocorrência', ink: palette.stamp.CANCELADA },
};

export const PRIORITY: Record<Priority, { label: string; level: number }> = {
  BAIXA: { label: 'Baixa', level: 1 },
  MEDIA: { label: 'Média', level: 2 },
  ALTA: { label: 'Alta', level: 3 },
  URGENTE: { label: 'Urgente', level: 4 },
};

export const PRIORITIES = Object.keys(PRIORITY) as Priority[];

export const PRIORITY_GUIDE: Record<Priority, { summary: string; examples: string }> = {
  BAIXA: {
    summary: 'Incomoda, mas não atrapalha o uso. Pode esperar alguns dias.',
    examples: 'Pintura descascada, banco riscado, placa torta.',
  },
  MEDIA: {
    summary: 'Atrapalha o uso, mas existe alternativa enquanto não resolvem.',
    examples: 'Lâmpada queimada no corredor, interfone falhando, torneira pingando.',
  },
  ALTA: {
    summary: 'Impede o uso de um espaço ou equipamento importante.',
    examples: 'Portão da garagem travado, elevador parado, falta de água em um bloco.',
  },
  URGENTE: {
    summary: 'Risco à segurança ou dano acontecendo agora.',
    examples: 'Vazamento ativo, fio exposto, cheiro de gás, pessoa presa no elevador.',
  },
};
export const STATUSES = Object.keys(STATUS) as OccurrenceStatus[];

export const ROLE: Record<Role, string> = {
  SOLICITANTE: 'Solicitante',
  GESTOR: 'Gestor',
};
