import { z } from 'zod';

export const PASSWORD_RULES = [
  { id: 'length', label: 'Pelo menos 8 caracteres', test: (v: string) => v.length >= 8 },
  { id: 'upper', label: 'Uma letra maiúscula', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'Uma letra minúscula', test: (v: string) => /[a-z]/.test(v) },
  { id: 'number', label: 'Um número', test: (v: string) => /\d/.test(v) },
  {
    id: 'special',
    label: 'Um caractere especial',
    test: (v: string) => /[^A-Za-z0-9]/.test(v),
  },
] as const;

export const strongPassword = z
  .string()
  .max(72, 'A senha pode ter no máximo 72 caracteres')
  .refine((value) => PASSWORD_RULES.every((rule) => rule.test(value)), {
    message: 'A senha ainda não atende a todos os requisitos',
  });
