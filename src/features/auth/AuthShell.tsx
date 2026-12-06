import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { Logo } from '../../components/Logo';
import { palette } from '../../theme';

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        alignItems: 'center',
        px: { xs: 2.5, sm: 5 },
        py: 6,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1040,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 420px' },
          gap: { xs: 5, md: 10 },
          alignItems: 'center',
        }}
      >
        <Box>
          <Logo />
          <Typography
            component="p"
            sx={{
              mt: { xs: 4, md: 8 },
              fontSize: { xs: 28, md: 38 },
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              maxWidth: 520,
            }}
          >
            Registre o problema. Acompanhe cada etapa até a solução.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 460 }}>
            Iluminação, vazamentos, equipamentos e acessibilidade em um só lugar, com responsável,
            prioridade e histórico de cada mudança.
          </Typography>
        </Box>
        <Box
          sx={{
            bgcolor: palette.sheet,
            borderRadius: '16px',
            p: { xs: 3, sm: 4.5 },
            boxShadow: '0 1px 2px rgba(35,39,43,0.06), 0 12px 32px rgba(35,39,43,0.08)',
          }}
        >
          <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
            {title}
          </Typography>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
