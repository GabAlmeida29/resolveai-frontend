import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { useAuth } from '../../auth/AuthContext';
import { strongPassword } from '../../auth/passwordRules';
import { errorMessage } from '../../api/client';
import { PasswordField } from '../../components/PasswordField';
import { AuthShell } from '../auth/AuthShell';

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual'),
    newPassword: strongPassword,
    confirm: z.string(),
  })
  .refine((data) => data.newPassword === data.confirm, {
    message: 'As senhas não conferem',
    path: ['confirm'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Escolha uma senha diferente da atual',
    path: ['newPassword'],
  });

type FormData = z.infer<typeof schema>;

export function ChangePasswordPage() {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const required = Boolean(user?.mustChangePassword);
  const { control, handleSubmit, formState } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setError(null);
    try {
      await changePassword(currentPassword, newPassword);
      navigate('/ocorrencias', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  const password = (name: keyof FormData, label: string, extra = {}) => (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <PasswordField
          {...field}
          {...extra}
          label={label}
          error={!!fieldState.error}
          helperText={fieldState.error?.message}
        />
      )}
    />
  );

  return (
    <AuthShell title={required ? 'Crie sua senha' : 'Trocar senha'}>
      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={2.5}>
          {required && (
            <Typography color="text.secondary">
              Olá, {user?.name.split(' ')[0]}. Sua conta foi criada por um gestor com uma senha
              provisória. Defina uma senha só sua para continuar.
            </Typography>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {password('currentPassword', required ? 'Senha provisória' : 'Senha atual', {
            autoComplete: 'current-password',
            autoFocus: true,
          })}
          {password('newPassword', 'Nova senha', {
            id: 'nova-senha',
            autoComplete: 'new-password',
            showRules: true,
          })}
          {password('confirm', 'Confirme a nova senha', { autoComplete: 'new-password' })}
          <Button type="submit" variant="contained" size="large" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Salvando…' : 'Salvar nova senha'}
          </Button>
          <Typography variant="body2" color="text.secondary">
            {required ? (
              <Link component="button" type="button" onClick={logout}>
                Sair e entrar com outra conta
              </Link>
            ) : (
              <Link component={RouterLink} to="/ocorrencias">
                Voltar para a fila
              </Link>
            )}
          </Typography>
        </Stack>
      </Box>
    </AuthShell>
  );
}
