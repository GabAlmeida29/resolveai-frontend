import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { EmptyState } from '../components/Feedback';

export function NotFoundPage() {
  return (
    <EmptyState
      title="Página não encontrada"
      description="O endereço pode estar errado ou a página foi removida."
      action={
        <Button component={RouterLink} to="/" variant="contained">
          Ir para o início
        </Button>
      }
    />
  );
}
