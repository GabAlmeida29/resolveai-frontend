import { http } from './client';
import type {
  ActivityEntry,
  ManagedUser,
  UserFilters,
  UserInput,
  Category,
  Comment,
  DashboardSummary,
  HistoryEntry,
  OccurrenceDetail,
  OccurrenceFilters,
  OccurrenceListItem,
  OccurrenceStatus,
  Page,
  Priority,
  Session,
  User,
} from './types';

export interface NewOccurrenceInput {
  title: string;
  description: string;
  categoryId: string;
  locationText: string;
  priority?: Priority;
  image?: File | null;
}

function cleanParams(filters: object) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined),
  );
}

export const api = {
  login: (email: string, password: string) =>
    http.post<Session>('/auth/login', { email, password }).then((r) => r.data),

  register: (name: string, email: string, password: string) =>
    http.post<Session>('/auth/register', { name, email, password }).then((r) => r.data),

  me: () => http.get<User>('/auth/me').then((r) => r.data),

  changePassword: (currentPassword: string, newPassword: string) =>
    http
      .post<Session>('/auth/change-password', { currentPassword, newPassword })
      .then((r) => r.data),

  categories: () => http.get<Category[]>('/categories').then((r) => r.data),

  managers: () => http.get<User[]>('/users/managers').then((r) => r.data),

  occurrences: (filters: OccurrenceFilters) =>
    http
      .get<Page<OccurrenceListItem>>('/occurrences', { params: cleanParams(filters) })
      .then((r) => r.data),

  occurrence: (id: string) => http.get<OccurrenceDetail>(`/occurrences/${id}`).then((r) => r.data),

  image: (id: string) =>
    http.get<Blob>(`/occurrences/${id}/image`, { responseType: 'blob' }).then((r) => r.data),

  createOccurrence: (input: NewOccurrenceInput) => {
    const form = new FormData();
    form.append('title', input.title);
    form.append('description', input.description);
    form.append('categoryId', input.categoryId);
    form.append('locationText', input.locationText);
    if (input.priority) form.append('priority', input.priority);
    if (input.image) form.append('image', input.image);
    return http.post<OccurrenceDetail>('/occurrences', form).then((r) => r.data);
  },

  changeStatus: (
    id: string,
    body: { status: OccurrenceStatus; note?: string; solution?: string },
  ) => http.patch<OccurrenceDetail>(`/occurrences/${id}/status`, body).then((r) => r.data),

  changePriority: (id: string, priority: Priority) =>
    http.patch<OccurrenceDetail>(`/occurrences/${id}/priority`, { priority }).then((r) => r.data),

  assign: (id: string, assigneeId: string | null) =>
    http.patch<OccurrenceDetail>(`/occurrences/${id}/assignee`, { assigneeId }).then((r) => r.data),

  activity: (id: string) =>
    http.get<ActivityEntry[]>(`/occurrences/${id}/activity`).then((r) => r.data),

  history: (id: string) =>
    http.get<HistoryEntry[]>(`/occurrences/${id}/history`).then((r) => r.data),

  comments: (id: string) => http.get<Comment[]>(`/occurrences/${id}/comments`).then((r) => r.data),

  addComment: (id: string, content: string, askRequester = false) =>
    http
      .post<Comment>(
        `/occurrences/${id}/comments`,
        askRequester ? { content, askRequester } : { content },
      )
      .then((r) => r.data),

  setAwaiting: (id: string, awaiting: boolean) =>
    http.patch<OccurrenceDetail>(`/occurrences/${id}/awaiting`, { awaiting }).then((r) => r.data),

  users: (filters: UserFilters) =>
    http.get<Page<ManagedUser>>('/users', { params: cleanParams(filters) }).then((r) => r.data),

  createUser: (input: UserInput) => http.post<ManagedUser>('/users', input).then((r) => r.data),

  updateUser: (id: string, input: UserInput) =>
    http.put<ManagedUser>(`/users/${id}`, input).then((r) => r.data),

  setUserActive: (id: string, active: boolean) =>
    http.patch<ManagedUser>(`/users/${id}/active`, { active }).then((r) => r.data),

  rate: (id: string, score: number, comment?: string) =>
    http.post(`/occurrences/${id}/rating`, { score, comment }).then((r) => r.data),

  dashboard: () => http.get<DashboardSummary>('/dashboard/summary').then((r) => r.data),
};
