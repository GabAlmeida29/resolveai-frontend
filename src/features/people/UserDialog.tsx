import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material';
import { errorMessage } from '../../api/client';
import { useCreateUser, useUpdateUser } from '../../api/hooks';
import type { ManagedUser, Role } from '../../api/types';
import { strongPassword } from '../../auth/passwordRules';
import { PasswordField } from '../../components/PasswordField';

const base = {
  name: z.string().trim().min(2, 'Informe o nome').max(120),
  email: z.string().trim().min(1, 'Informe o e-mail').email('E-mail inválido').max(160),
  role: z.enum(['SOLICITANTE', 'GESTOR']),
};
const createSchema = z.object({ ...base, password: strongPassword });
const editSchema = z.object({
  ...base,
  password: z.union([z.literal(''), strongPassword]),
});

type FormData = { name: string; email: string; role: Role; password: string };

interface Props {
  open: boolean;
  person?: ManagedUser | null;
  isSelf?: boolean;
  defaultRole?: Role;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function UserDialog({
  open,
  person,
  isSelf = false,
  defaultRole = 'SOLICITANTE',
  onClose,
  onSaved,
}: Props) {
  const editing = Boolean(person);
  const create = useCreateUser();
  const update = useUpdateUser();
  const [error, setError] = useState<string | null>(null);
  const { register, control, handleSubmit, reset, formState } = useForm<FormData>({
    resolver: zodResolver(editing ? editSchema : createSchema),
    defaultValues: { name: '', email: '', role: defaultRole, password: '' },
  });

  useEffect(() => {
    if (!open) return;
    setError(null);
    reset(
      person
        ? { name: person.name, email: person.email, role: person.role, password: '' }
        : { name: '', email: '', role: defaultRole, password: '' },
    );
  }, [open, person, defaultRole, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      if (person) {
        await update.mutateAsync({ id: person.id, input: values });
        onSaved(`Dados de ${values.name} atualizados.`);
      } else {
        await create.mutateAsync(values);
        onSaved(
          `${values.name} cadastrado. Envie o e-mail e a senha provisória; a pessoa cria a própria senha no primeiro acesso.`,
        );
      }
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  const pending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={onSubmit} noValidate>
        <DialogTitle>{editing ? 'Editar pessoa' : 'Cadastrar pessoa'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.25} sx={{ pt: 0.5 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Nome"
              autoFocus
              {...register('name')}
              error={Boolean(formState.errors.name)}
              helperText={formState.errors.name?.message}
            />
            <TextField
              label="E-mail"
              type="email"
              autoComplete="off"
              {...register('email')}
              error={Boolean(formState.errors.email)}
              helperText={formState.errors.email?.message}
            />
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <FormControl disabled={isSelf}>
                  <FormLabel id="perfil-label">Perfil</FormLabel>
                  <RadioGroup row aria-labelledby="perfil-label" {...field}>
                    <FormControlLabel value="SOLICITANTE" control={<Radio />} label="Solicitante" />
                    <FormControlLabel value="GESTOR" control={<Radio />} label="Gestor" />
                  </RadioGroup>
                  <FormHelperText>
                    {isSelf
                      ? 'Você não pode alterar o próprio perfil.'
                      : 'Gestores atendem a fila, veem relatórios e cadastram pessoas.'}
                  </FormHelperText>
                </FormControl>
              )}
            />
            <Controller
              name="password"
              control={control}
              render={({ field, fieldState }) => (
                <PasswordField
                  {...field}
                  id="senha-provisoria"
                  label={editing ? 'Nova senha provisória' : 'Senha provisória'}
                  autoComplete="new-password"
                  showRules={!editing || field.value !== ''}
                  error={Boolean(fieldState.error)}
                  helperText={
                    fieldState.error?.message ??
                    (editing
                      ? 'Deixe em branco para manter a senha atual. Se preencher, a pessoa troca no próximo acesso.'
                      : 'A pessoa usa esta senha no primeiro acesso e cria a dela em seguida.')
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={pending}>
            {pending ? 'Salvando…' : editing ? 'Salvar alterações' : 'Cadastrar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
