import { useEffect, useState } from 'react';
import { Box, ButtonBase, Dialog, IconButton, Skeleton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import { useImage } from '../api/hooks';

export function OccurrenceImage({ id, alt }: { id: string; alt: string }) {
  const { data, isLoading, isError } = useImage(id, true);
  const [url, setUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!data) return;
    const objectUrl = URL.createObjectURL(data);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [data]);

  if (isLoading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 1 }} />;
  if (isError || !url) {
    return (
      <Typography variant="body2" color="text.secondary">
        Não foi possível carregar a imagem.
      </Typography>
    );
  }

  return (
    <>
      <ButtonBase
        onClick={() => setOpen(true)}
        aria-label="Ampliar foto"
        sx={{
          display: 'block',
          position: 'relative',
          width: '100%',
          borderRadius: 1,
          overflow: 'hidden',
          border: 1,
          borderColor: 'divider',
          '&:hover .zoom-hint, &.Mui-focusVisible .zoom-hint': { opacity: 1 },
        }}
      >
        <Box
          component="img"
          src={url}
          alt={alt}
          sx={{ display: 'block', width: '100%', maxHeight: 420, objectFit: 'cover' }}
        />
        <Box
          className="zoom-hint"
          aria-hidden
          sx={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            px: 1.25,
            py: 0.5,
            borderRadius: '999px',
            bgcolor: 'rgba(20,23,26,0.72)',
            color: '#FFFFFF',
            fontSize: 13,
            fontWeight: 600,
            opacity: 0.85,
            transition: 'opacity 150ms',
          }}
        >
          <ZoomInIcon sx={{ fontSize: 18 }} />
          Ampliar
        </Box>
      </ButtonBase>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth={false}
        aria-label={alt}
        slotProps={{
          paper: {
            sx: { bgcolor: '#0E1012', m: { xs: 1, sm: 3 }, borderRadius: 2, overflow: 'hidden' },
          },
        }}
      >
        <IconButton
          onClick={() => setOpen(false)}
          aria-label="Fechar foto"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            color: '#FFFFFF',
            bgcolor: 'rgba(0,0,0,0.45)',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.65)' },
          }}
        >
          <CloseIcon />
        </IconButton>
        <Box
          component="img"
          src={url}
          alt={alt}
          sx={{
            display: 'block',
            maxWidth: 'calc(100vw - 48px)',
            maxHeight: 'calc(100vh - 48px)',
            objectFit: 'contain',
          }}
        />
      </Dialog>
    </>
  );
}
