import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../../auth/AuthContext';
import { errorMessage } from '../../api/client';
import { AuthShell } from './AuthShell';
import { PasswordField } from '../../components/PasswordField';
import { strongPassword } from '../../auth/passwordRules';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Informe seu nome').max(120),
    email: z.string().trim().min(1, 'Informe seu e-mail').email('E-mail inválido'),
    password: strongPassword,
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'As senhas não conferem',
    path: ['confirm'],
  });

type FormData = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { register, control, handleSubmit, formState } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirm: '' },
  });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setError(null);
    try {
      await signUp(name, email, password);
      navigate('/ocorrencias/nova', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  const field = (name: keyof FormData) => ({
    ...register(name),
    error: !!formState.errors[name],
    helperText: formState.errors[name]?.message,
  });

  return (
    <AuthShell title="Criar conta">
      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Nome" autoComplete="name" autoFocus {...field('name')} />
          <TextField label="E-mail" type="email" autoComplete="email" {...field('email')} />
          <Controller
            name="password"
            control={control}
            render={({ field: input, fieldState }) => (
              <PasswordField
                {...input}
                id="senha"
                label="Senha"
                autoComplete="new-password"
                showRules
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="confirm"
            control={control}
            render={({ field: input, fieldState }) => (
              <PasswordField
                {...input}
                label="Confirme a senha"
                autoComplete="new-password"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Button type="submit" variant="contained" size="large" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Criando conta…' : 'Criar conta'}
          </Button>
          <Typography variant="body2" color="text.secondary">
            Já tem conta?{' '}
            <Link component={RouterLink} to="/entrar">
              Entrar
            </Link>
          </Typography>
        </Stack>
      </Box>
    </AuthShell>
  );
}
