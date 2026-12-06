export type Role = 'SOLICITANTE' | 'GESTOR';
export type OccurrenceStatus =
  'ABERTA' | 'EM_ANALISE' | 'EM_ATENDIMENTO' | 'RESOLVIDA' | 'CANCELADA';
export type Priority = 'BAIXA' | 'MEDIA' | 'ALTA' | 'URGENTE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active?: boolean;
  mustChangePassword?: boolean;
}

export interface ManagedUser extends User {
  active: boolean;
  createdAt: string;
}

export interface UserInput {
  name: string;
  email: string;
  role: Role;
  password?: string;
}

export interface UserFilters {
  page?: number;
  size?: number;
  q?: string;
  role?: Role | '';
  active?: 'true' | 'false' | '';
}

export interface Session {
  token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
}

export interface UserSummary {
  id: string;
  name: string;
}

export interface OccurrenceListItem {
  protocol: string;
  id: string;
  title: string;
  status: OccurrenceStatus;
  priority: Priority;
  category: Category;
  locationText: string;
  requester: UserSummary;
  assignee: UserSummary | null;
  hasImage: boolean;
  awaitingRequester: boolean;
  awaitingSince: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OccurrenceDetail extends OccurrenceListItem {
  description: string;
  latitude: number | null;
  longitude: number | null;
  solution: string | null;
  resolvedAt: string | null;
  imageUrl: string | null;
  rating: { score: number; comment: string | null; createdAt: string } | null;
  permissions: {
    allowedTransitions: OccurrenceStatus[];
    canRate: boolean;
    canComment: boolean;
    canManage: boolean;
    canRequestReply: boolean;
  };
}

export interface Page<T> {
  data: T[];
  meta: { page: number; size: number; total: number; totalPages: number };
}

export interface HistoryEntry {
  id: string;
  fromStatus: OccurrenceStatus | null;
  toStatus: OccurrenceStatus;
  note: string | null;
  changedAt: string;
  changedBy: { id: string; name: string; role: Role };
}

export type ActivityType = 'STATUS' | 'PRIORITY' | 'ASSIGNEE' | 'AWAITING_REPLY';

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  from: string | null;
  to: string | null;
  note: string | null;
  changedAt: string;
  changedBy: { id: string; name: string; role: Role };
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; role: Role };
}

export interface DashboardSummary {
  total: number;
  open: number;
  byStatus: Record<OccurrenceStatus, number>;
  byPriority: Record<Priority, number>;
  byCategory: { categoryId: string; name: string; count: number }[];
  avgResolutionHours: number | null;
  avgRating: number | null;
  ratingsCount: number;
  openOlderThan7Days: number;
  unassignedOpen: number;
  awaitingRequester: number;
  weekly: { week: string; opened: number; resolved: number }[];
}

export interface OccurrenceFilters {
  page?: number;
  size?: number;
  status?: OccurrenceStatus | string;
  priority?: Priority | '';
  categoryId?: string;
  assigneeId?: string;
  q?: string;
  sort?: string;
  unassigned?: 'true' | '';
  awaiting?: 'true' | '';
  pendingRating?: 'true' | '';
  createdFrom?: string;
  createdTo?: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details: unknown };
}
