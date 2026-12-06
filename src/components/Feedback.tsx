import type { ReactNode } from 'react';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { errorMessage } from '../api/client';

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 2,
        mb: 3.5,
      }}
    >
      <Box sx={{ maxWidth: 680 }}>
        <Typography variant="h1">{title}</Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

export function Loading({ label = 'Carregando', rows = 5 }: { label?: string; rows?: number }) {
  return (
    <Stack spacing={1.25} role="status" aria-label={label} sx={{ py: 2 }}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={index === 0 ? 28 : 44}
          width={index === 0 ? '40%' : '100%'}
        />
      ))}
    </Stack>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Tentar de novo
          </Button>
        )
      }
    >
      {errorMessage(error)}
    </Alert>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Box sx={{ py: 7, maxWidth: 440 }}>
      <Typography variant="h3">{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: action ? 2.5 : 0 }}>
        {description}
      </Typography>
      {action}
    </Box>
  );
}
