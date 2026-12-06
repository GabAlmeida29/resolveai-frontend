import { useEffect, useRef, useState } from 'react';
import { Box, Button, FormHelperText, IconButton, Typography } from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CloseIcon from '@mui/icons-material/Close';

import { IMAGE_TYPES, MAX_IMAGE_MB, validateImage } from './image';

interface Props {
  value: File | null;
  onChange: (file: File | null) => void;
}

export function ImagePicker({ value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!value) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const problem = validateImage(file);
    setError(problem);
    onChange(problem ? null : file);
  };

  return (
    <Box>
      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        hidden
        data-testid="image-input"
        onChange={(event) => {
          pick(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {preview ? (
        <Box sx={{ position: 'relative', display: 'inline-block' }}>
          <Box
            component="img"
            src={preview}
            alt="Pré-visualização da imagem anexada"
            sx={{
              display: 'block',
              maxWidth: '100%',
              maxHeight: 240,
              borderRadius: 1,
              border: 1,
              borderColor: 'divider',
            }}
          />
          <IconButton
            aria-label="Remover imagem"
            onClick={() => onChange(null)}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'background.paper' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        <Box
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            pick(event.dataTransfer.files?.[0]);
          }}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1.5,
            py: 1.25,
            px: dragging ? 1.5 : 0,
            borderBottom: '1px solid',
            borderColor: error ? 'error.main' : 'divider',
            bgcolor: dragging ? 'action.selected' : 'transparent',
            transition: 'background-color 150ms ease-out, padding 150ms ease-out',
          }}
        >
          <Button
            variant="outlined"
            startIcon={<AddPhotoAlternateOutlinedIcon />}
            onClick={() => input.current?.click()}
          >
            Anexar foto
          </Button>
          <Typography variant="body2" color="text.secondary">
            {dragging
              ? 'Solte a imagem para anexar.'
              : `Ou arraste para cá. JPEG, PNG ou WEBP de até ${MAX_IMAGE_MB} MB.`}
          </Typography>
        </Box>
      )}
      {error && <FormHelperText error>{error}</FormHelperText>}
    </Box>
  );
}
