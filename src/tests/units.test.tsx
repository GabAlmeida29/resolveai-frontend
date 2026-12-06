import { render, screen, within } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import { errorCode, errorMessage } from '../api/client';
import { validateImage } from '../components/image';
import { StatusLine } from '../components/StatusLine';
import { PriorityMark, StatusChip } from '../components/StatusChip';
import { formatHours } from '../constants/format';
import type { HistoryEntry } from '../api/types';

function axiosError(status?: number, code?: string, message = 'msg') {
  const config = { headers: new AxiosHeaders() };
  const response = status
    ? {
        status,
        statusText: '',
        headers: {},
        config,
        data: { error: { code, message, details: null } },
      }
    : undefined;
  return new AxiosError('falhou', 'ERR', config, undefined, response);
}

const entry = (to: HistoryEntry['toStatus'], note: string | null = null): HistoryEntry => ({
  id: to,
  fromStatus: null,
  toStatus: to,
  note,
  changedAt: '2026-12-01T12:00:00.000Z',
  changedBy: { id: 'u1', name: 'Carla Mendes', role: 'GESTOR' },
});

describe('errorMessage', () => {
  it('traduz códigos conhecidos', () => {
    expect(errorMessage(axiosError(409, 'CONFLICT'))).toMatch(/Outra pessoa alterou/);
    expect(errorMessage(axiosError(413, 'FILE_TOO_LARGE'))).toMatch(/5 MB/);
  });

  it('usa a mensagem da API quando o código é desconhecido', () => {
    expect(errorMessage(axiosError(400, 'VALIDATION_ERROR', 'Dados inválidos'))).toBe(
      'Dados inválidos',
    );
  });

  it('explica falha de rede', () => {
    expect(errorMessage(axiosError())).toMatch(/servidor/);
  });

  it('cai em mensagem genérica para erros que não são da API', () => {
    expect(errorMessage(new Error('x'))).toMatch(/Algo deu errado/);
    expect(errorCode(new Error('x'))).toBeUndefined();
    expect(errorCode(axiosError(404, 'NOT_FOUND'))).toBe('NOT_FOUND');
  });
});

describe('validateImage', () => {
  const file = (type: string, size: number) => new File([new Uint8Array(size)], 'f', { type });

  it.each(['image/jpeg', 'image/png', 'image/webp'])('aceita %s', (type) => {
    expect(validateImage(file(type, 10))).toBeNull();
  });

  it('rejeita formato', () => {
    expect(validateImage(file('application/pdf', 10))).toMatch(/Formato/);
  });

  it('rejeita acima de 5 MB', () => {
    expect(validateImage(file('image/png', 5 * 1024 * 1024 + 1))).toMatch(/5 MB/);
  });
});

describe('formatadores', () => {
  it.each([
    [null, '—'],
    [5.25, '5,3 h'],
    [36, '1,5 dias'],
  ])('formatHours(%s) = %s', (value, expected) => {
    expect(formatHours(value)).toBe(expected);
  });
});

describe('StatusLine', () => {
  it('marca etapas atingidas, atual e próximas', () => {
    render(
      <StatusLine
        status="EM_ANALISE"
        history={[entry('ABERTA'), entry('EM_ANALISE', 'Verificando')]}
      />,
    );
    const items = within(screen.getByRole('list', { name: /linha do tempo/i })).getAllByRole(
      'listitem',
    );
    expect(items).toHaveLength(4);
    ['Aberta', 'Em análise', 'Em atendimento', 'Resolvida'].forEach((label, index) =>
      expect(items[index]).toHaveTextContent(label),
    );
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(/Verificando/)).toBeInTheDocument();
    expect(screen.getAllByText('Aguardando')).toHaveLength(2);
  });

  it('cancelada mostra só o caminho percorrido e o cancelamento', () => {
    render(
      <StatusLine
        status="CANCELADA"
        history={[entry('ABERTA'), entry('CANCELADA', 'Duplicada')]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('Cancelada');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
  });
});

describe('chips', () => {
  it('status com rótulo legível', () => {
    render(<StatusChip status="EM_ATENDIMENTO" />);
    expect(screen.getByText('Em atendimento')).toBeInTheDocument();
  });

  it('prioridade acessível', () => {
    render(<PriorityMark priority="URGENTE" />);
    expect(screen.getByLabelText('Prioridade urgente')).toBeInTheDocument();
  });
});
