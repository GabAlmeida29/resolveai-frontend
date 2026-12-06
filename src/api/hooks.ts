import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type NewOccurrenceInput } from './endpoints';
import { errorCode } from './client';
import type {
  OccurrenceDetail,
  OccurrenceFilters,
  OccurrenceStatus,
  Priority,
  UserFilters,
  UserInput,
} from './types';

const keys = {
  categories: ['categories'] as const,
  managers: ['managers'] as const,
  occurrences: (filters: OccurrenceFilters) => ['occurrences', filters] as const,
  occurrence: (id: string) => ['occurrence', id] as const,
  history: (id: string) => ['occurrence', id, 'history'] as const,
  activity: (id: string) => ['occurrence', id, 'activity'] as const,
  comments: (id: string) => ['occurrence', id, 'comments'] as const,
  image: (id: string) => ['occurrence', id, 'image'] as const,
  dashboard: ['dashboard'] as const,
  users: (filters: UserFilters) => ['users', filters] as const,
};

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: api.categories, staleTime: 10 * 60 * 1000 });

export const useManagers = (enabled = true) =>
  useQuery({ queryKey: keys.managers, queryFn: api.managers, staleTime: 5 * 60 * 1000, enabled });

export const useOccurrences = (filters: OccurrenceFilters) =>
  useQuery({
    queryKey: keys.occurrences(filters),
    queryFn: () => api.occurrences(filters),
    placeholderData: keepPreviousData,
  });

export const useOccurrence = (id: string, options: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: keys.occurrence(id),
    queryFn: () => api.occurrence(id),
    retry: false,
    enabled: options.enabled ?? true,
  });

export const useHistory = (id: string) =>
  useQuery({ queryKey: keys.history(id), queryFn: () => api.history(id) });

export const useActivity = (id: string) =>
  useQuery({ queryKey: keys.activity(id), queryFn: () => api.activity(id) });

export const useComments = (id: string) =>
  useQuery({ queryKey: keys.comments(id), queryFn: () => api.comments(id) });

export const useImage = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: keys.image(id),
    queryFn: () => api.image(id),
    enabled,
    staleTime: 5 * 60 * 1000,
  });

export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: api.dashboard });

export function useCreateOccurrence() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: NewOccurrenceInput) => api.createOccurrence(input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['occurrences'] });
      client.invalidateQueries({ queryKey: keys.dashboard });
    },
  });
}

function useOccurrenceMutation<TVars>(id: string, fn: (vars: TVars) => Promise<OccurrenceDetail>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (detail) => {
      client.setQueryData(keys.occurrence(id), detail);
      client.invalidateQueries({ queryKey: keys.history(id) });
      client.invalidateQueries({ queryKey: keys.activity(id) });
      client.invalidateQueries({ queryKey: ['occurrences'] });
      client.invalidateQueries({ queryKey: keys.dashboard });
    },
    onError: (error) => {
      if (errorCode(error) === 'CONFLICT') {
        client.invalidateQueries({ queryKey: keys.occurrence(id) });
        client.invalidateQueries({ queryKey: keys.history(id) });
      }
    },
  });
}

export const useChangeStatus = (id: string) =>
  useOccurrenceMutation(
    id,
    (vars: { status: OccurrenceStatus; note?: string; solution?: string }) =>
      api.changeStatus(id, vars),
  );

export const useChangePriority = (id: string) =>
  useOccurrenceMutation(id, (priority: Priority) => api.changePriority(id, priority));

export const useAssign = (id: string) =>
  useOccurrenceMutation(id, (assigneeId: string | null) => api.assign(id, assigneeId));

export function useAddComment(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ content, askRequester }: { content: string; askRequester?: boolean }) =>
      api.addComment(id, content, askRequester),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.comments(id) });
      client.invalidateQueries({ queryKey: keys.occurrence(id) });
      client.invalidateQueries({ queryKey: ['occurrences'] });
      client.invalidateQueries({ queryKey: keys.dashboard });
    },
  });
}

export const useSetAwaiting = (id: string) =>
  useOccurrenceMutation(id, (awaiting: boolean) => api.setAwaiting(id, awaiting));

export const useUsers = (filters: UserFilters) =>
  useQuery({
    queryKey: keys.users(filters),
    queryFn: () => api.users(filters),
    placeholderData: keepPreviousData,
  });

function useUserMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['users'] });
      client.invalidateQueries({ queryKey: keys.managers });
      client.invalidateQueries({ queryKey: ['occurrences'] });
      client.invalidateQueries({ queryKey: ['occurrence'] });
      client.invalidateQueries({ queryKey: keys.dashboard });
    },
  });
}

export const useCreateUser = () => useUserMutation((input: UserInput) => api.createUser(input));

export const useUpdateUser = () =>
  useUserMutation(({ id, input }: { id: string; input: UserInput }) => api.updateUser(id, input));

export const useSetUserActive = () =>
  useUserMutation(({ id, active }: { id: string; active: boolean }) =>
    api.setUserActive(id, active),
  );

export function useRate(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ score, comment }: { score: number; comment?: string }) =>
      api.rate(id, score, comment),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.occurrence(id) });
      client.invalidateQueries({ queryKey: ['occurrences'] });
      client.invalidateQueries({ queryKey: keys.dashboard });
    },
  });
}
