import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from './types';

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3333').replace(/\/$/, '');

const TOKEN_KEY = 'resolveai.token';

export const tokenStorage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      return;
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      return;
    }
  },
};

export const http = axios.create({ baseURL: API_URL, timeout: 30000 });

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

http.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const isLogin = error.config?.url?.startsWith('/auth/login');
    if (error.response?.status === 401 && !isLogin && tokenStorage.get()) {
      tokenStorage.clear();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

const MESSAGES: Record<string, string> = {
  EMAIL_IN_USE: 'Este e-mail já está cadastrado. Use outro.',
  USER_INACTIVE: 'Este acesso foi desativado. Fale com um gestor para reativar.',
  INVALID_PASSWORD: 'A senha atual não confere.',
  PASSWORD_CHANGE_REQUIRED: 'Troque a senha provisória para continuar.',
  RATING_PENDING: 'Avalie o atendimento das ocorrências resolvidas antes de registrar uma nova.',
  INVALID_TRANSITION: 'Essa mudança de status não é permitida a partir do status atual.',
  CONFLICT:
    'Outra pessoa alterou esta ocorrência agora há pouco. Atualizamos os dados; revise e tente de novo.',
  FILE_TOO_LARGE: 'A imagem passa do limite de 5 MB. Escolha uma imagem menor.',
  UNSUPPORTED_MEDIA_TYPE: 'Formato de imagem não aceito. Use JPEG, PNG ou WEBP.',
  ALREADY_RATED: 'Esta ocorrência já foi avaliada.',
  NOT_RESOLVED: 'Só dá para avaliar depois que a ocorrência for resolvida.',
  OCCURRENCE_CLOSED: 'Esta ocorrência foi finalizada e não aceita mais alterações.',
  INVALID_ASSIGNEE: 'O responsável precisa ser um gestor.',
  INVALID_CATEGORY: 'Categoria indisponível. Escolha outra.',
  FORBIDDEN: 'Seu perfil não tem permissão para essa ação.',
  NOT_FOUND:
    'Não encontramos o que você procurou. Ela pode ter sido removida ou pertencer a outra pessoa.',
};

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.';
    }
    const body = error.response.data?.error;
    if (body?.code && MESSAGES[body.code]) return MESSAGES[body.code];
    if (body?.message) return body.message;
  }
  return 'Algo deu errado. Tente de novo em instantes.';
}

export function errorCode(error: unknown): string | undefined {
  return axios.isAxiosError<ApiErrorBody>(error) ? error.response?.data?.error?.code : undefined;
}
