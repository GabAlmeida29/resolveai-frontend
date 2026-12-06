import type {
  Category,
  Comment,
  HistoryEntry,
  OccurrenceDetail,
  OccurrenceStatus,
  Priority,
  Role,
  User,
  ActivityEntry,
} from '../../api/types';

const PASSWORD = '123456';

export type StoredUser = User & {
  password: string;
  active: boolean;
  createdAt: string;
  mustChangePassword: boolean;
};

const seedUsers = (): StoredUser[] =>
  [
    {
      id: 'u-gestor',
      name: 'Carla Mendes',
      email: 'gestor@resolveai.com',
      role: 'GESTOR',
      password: PASSWORD,
    },
    {
      id: 'u-gestor2',
      name: 'Roberto Lima',
      email: 'gestora@resolveai.com',
      role: 'GESTOR',
      password: PASSWORD,
    },
    {
      id: 'u-joao',
      name: 'João Silva',
      email: 'joao@resolveai.com',
      role: 'SOLICITANTE',
      password: PASSWORD,
    },
    {
      id: 'u-ana',
      name: 'Ana Souza',
      email: 'ana@resolveai.com',
      role: 'SOLICITANTE',
      password: PASSWORD,
    },
  ].map((user) => ({
    ...user,
    role: user.role as Role,
    active: true,
    mustChangePassword: false,
    createdAt: '2026-01-05T12:00:00.000Z',
  }));

export const users: StoredUser[] = seedUsers();

export function resetUsers() {
  users.splice(0, users.length, ...seedUsers());
}

export const categories: Category[] = [
  'Acessibilidade',
  'Equipamento',
  'Iluminação',
  'Limpeza',
  'Manutenção',
  'Outros',
  'Segurança',
  'Vazamento',
].map((name, index) => ({ id: `c-${index + 1}`, name }));

interface StoredOccurrence {
  id: string;
  protocol: string;
  title: string;
  description: string;
  categoryId: string;
  locationText: string;
  priority: Priority;
  status: OccurrenceStatus;
  requesterId: string;
  assigneeId: string | null;
  solution: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  image: Blob | null;
  rating: { score: number; comment: string | null; createdAt: string } | null;
  awaitingRequester: boolean;
  awaitingSince: string | null;
  history: HistoryEntry[];
  comments: Comment[];
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

let sequence = 0;
let protocolSequence = 0;
export const nextProtocol = () =>
  `RA-${new Date().getFullYear()}-${String(++protocolSequence).padStart(6, '0')}`;
const nextId = (prefix: string) =>
  `${(++sequence * 7919).toString(16).padStart(8, '0')}-${prefix.padEnd(4, '0')}-4000-8000-000000000000`;

function userRef(id: string) {
  const user = users.find((u) => u.id === id)!;
  return { id: user.id, name: user.name, role: user.role as Role };
}

function seedOccurrence(input: {
  title: string;
  description: string;
  category: string;
  location: string;
  priority: Priority;
  requester: string;
  assignee?: string;
  createdHoursAgo: number;
  steps: { to: OccurrenceStatus; hoursAgo: number; by: string; note?: string }[];
  solution?: string;
  rating?: number;
  comments?: { by: string; hoursAgo: number; content: string }[];
  awaitingHoursAgo?: number;
}): StoredOccurrence {
  const id = nextId('a');
  const created = hoursAgo(input.createdHoursAgo);
  const protocol = `RA-${new Date(created).getFullYear()}-${String(1000 - input.createdHoursAgo).padStart(6, '0')}`;
  const history: HistoryEntry[] = [
    {
      id: nextId('h'),
      fromStatus: null,
      toStatus: 'ABERTA',
      note: null,
      changedAt: created,
      changedBy: userRef(input.requester),
    },
  ];
  let previous: OccurrenceStatus = 'ABERTA';
  for (const step of input.steps) {
    history.push({
      id: nextId('h'),
      fromStatus: previous,
      toStatus: step.to,
      note: step.note ?? null,
      changedAt: hoursAgo(step.hoursAgo),
      changedBy: userRef(step.by),
    });
    previous = step.to;
  }
  const resolved = input.steps.find((s) => s.to === 'RESOLVIDA');
  return {
    id,
    protocol,
    title: input.title,
    description: input.description,
    categoryId: categories.find((c) => c.name === input.category)!.id,
    locationText: input.location,
    priority: input.priority,
    status: previous,
    requesterId: input.requester,
    assigneeId: input.assignee ?? null,
    solution: input.solution ?? null,
    resolvedAt: resolved ? hoursAgo(resolved.hoursAgo) : null,
    createdAt: created,
    updatedAt: history[history.length - 1].changedAt,
    image: null,
    rating: input.rating ? { score: input.rating, comment: null, createdAt: hoursAgo(1) } : null,
    awaitingRequester: input.awaitingHoursAgo !== undefined,
    awaitingSince: input.awaitingHoursAgo !== undefined ? hoursAgo(input.awaitingHoursAgo) : null,
    history,
    comments: (input.comments ?? []).map((c) => ({
      id: nextId('m'),
      content: c.content,
      createdAt: hoursAgo(c.hoursAgo),
      author: userRef(c.by),
    })),
  };
}

function createSeed(): StoredOccurrence[] {
  sequence = 0;
  protocolSequence = 100;
  return [
    seedOccurrence({
      title: 'Portão da garagem não fecha sozinho',
      description:
        'O portão automático não está fechando após a passagem dos carros e fica aberto até alguém acionar de novo.',
      category: 'Segurança',
      location: 'Portão principal da garagem',
      priority: 'URGENTE',
      requester: 'u-joao',
      assignee: 'u-gestor',
      createdHoursAgo: 50,
      steps: [
        { to: 'EM_ANALISE', hoursAgo: 46, by: 'u-gestor', note: 'Acionando a empresa do portão' },
      ],
      comments: [
        { by: 'u-gestor', hoursAgo: 45, content: 'Técnico agendado para amanhã pela manhã.' },
        {
          by: 'u-joao',
          hoursAgo: 44,
          content: 'Obrigado! Enquanto isso o porteiro está fechando manualmente.',
        },
      ],
    }),
    seedOccurrence({
      title: 'Lâmpada queimada no hall do bloco B',
      description:
        'A lâmpada do hall de entrada do bloco B está queimada há dois dias e o acesso fica escuro à noite.',
      category: 'Iluminação',
      location: 'Bloco B, hall de entrada',
      priority: 'MEDIA',
      requester: 'u-joao',
      createdHoursAgo: 5,
      steps: [],
    }),
    seedOccurrence({
      title: 'Elevador social parando entre andares',
      description:
        'O elevador social do bloco A parou entre o 3º e o 4º andar duas vezes nesta semana.',
      category: 'Equipamento',
      location: 'Bloco A, elevador social',
      priority: 'ALTA',
      requester: 'u-ana',
      assignee: 'u-gestor',
      createdHoursAgo: 72,
      steps: [
        { to: 'EM_ANALISE', hoursAgo: 71, by: 'u-gestor' },
        {
          to: 'EM_ATENDIMENTO',
          hoursAgo: 48,
          by: 'u-gestor',
          note: 'Empresa de manutenção acionada',
        },
      ],
      comments: [
        {
          by: 'u-gestor',
          hoursAgo: 20,
          content:
            'A empresa precisa saber: o elevador parou com alguém dentro? Em que horário aconteceu?',
        },
      ],
      awaitingHoursAgo: 20,
    }),
    seedOccurrence({
      title: 'Lixeira do playground quebrada',
      description:
        'A lixeira de coleta seletiva do playground está com a tampa quebrada e o lixo espalha com o vento.',
      category: 'Limpeza',
      location: 'Playground',
      priority: 'BAIXA',
      requester: 'u-joao',
      assignee: 'u-gestor2',
      createdHoursAgo: 480,
      steps: [
        { to: 'EM_ANALISE', hoursAgo: 476, by: 'u-gestor2' },
        { to: 'EM_ATENDIMENTO', hoursAgo: 456, by: 'u-gestor2' },
        { to: 'RESOLVIDA', hoursAgo: 432, by: 'u-gestor2', note: 'Troca realizada' },
      ],
      solution: 'Lixeira substituída por um modelo novo com tampa reforçada.',
      rating: 5,
    }),
    seedOccurrence({
      title: 'Escada de incêndio com caixas acumuladas',
      description:
        'A escada de incêndio do bloco B está com caixas deixadas por moradores, bloqueando parte da passagem.',
      category: 'Limpeza',
      location: 'Bloco B, escada de incêndio',
      priority: 'MEDIA',
      requester: 'u-ana',
      createdHoursAgo: 360,
      steps: [{ to: 'CANCELADA', hoursAgo: 358, by: 'u-ana', note: 'Registrei em duplicidade.' }],
    }),
  ];
}

export function toDetail(occ: StoredOccurrence, viewer: User): OccurrenceDetail {
  const category = categories.find((c) => c.id === occ.categoryId)!;
  const requester = users.find((u) => u.id === occ.requesterId)!;
  const assignee = occ.assigneeId ? users.find((u) => u.id === occ.assigneeId)! : null;
  const isOwner = occ.requesterId === viewer.id;
  const transitions: Record<OccurrenceStatus, OccurrenceStatus[]> = {
    ABERTA: ['EM_ANALISE', 'CANCELADA'],
    EM_ANALISE: ['EM_ATENDIMENTO', 'CANCELADA'],
    EM_ATENDIMENTO: ['RESOLVIDA', 'CANCELADA'],
    RESOLVIDA: [],
    CANCELADA: [],
  };
  const allowed = transitions[occ.status].filter(
    (to) => viewer.role === 'GESTOR' || (isOwner && occ.status === 'ABERTA' && to === 'CANCELADA'),
  );
  return {
    id: occ.id,
    protocol: occ.protocol,
    title: occ.title,
    status: occ.status,
    priority: occ.priority,
    category,
    locationText: occ.locationText,
    requester: { id: requester.id, name: requester.name },
    assignee: assignee ? { id: assignee.id, name: assignee.name } : null,
    hasImage: occ.image !== null,
    awaitingRequester: occ.awaitingRequester,
    awaitingSince: occ.awaitingSince,
    createdAt: occ.createdAt,
    updatedAt: occ.updatedAt,
    description: occ.description,
    latitude: null,
    longitude: null,
    solution: occ.solution,
    resolvedAt: occ.resolvedAt,
    imageUrl: occ.image ? `/occurrences/${occ.id}/image` : null,
    rating: occ.rating,
    permissions: {
      allowedTransitions: allowed,
      canRate: isOwner && occ.status === 'RESOLVIDA' && occ.rating === null,
      canComment: occ.status !== 'CANCELADA',
      canManage: viewer.role === 'GESTOR',
      canRequestReply:
        viewer.role === 'GESTOR' && occ.status !== 'RESOLVIDA' && occ.status !== 'CANCELADA',
    },
  };
}

export const db = { occurrences: createSeed() };

export const changeLog = new Map<string, ActivityEntry[]>();

export function resetDb() {
  db.occurrences = createSeed();
  changeLog.clear();
}

export { nextId, userRef };
