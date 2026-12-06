import { useState } from 'react';
import { Alert, Box, Button, Rating, TextField, Typography } from '@mui/material';
import { palette } from '../../theme';
import { useRate } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { OccurrenceDetail } from '../../api/types';

const LABELS: Record<number, string> = {
  1: 'Muito insatisfeito',
  2: 'Insatisfeito',
  3: 'Razoável',
  4: 'Satisfeito',
  5: 'Muito satisfeito',
};

export function RatingSection({ occurrence }: { occurrence: OccurrenceDetail }) {
  if (occurrence.rating) {
    return (
      <Box
        component="section"
        sx={{
          py: 2.5,
          borderTop: `1px solid ${palette.rule}`,
          borderBottom: `1px solid ${palette.rule}`,
        }}
      >
        <Typography variant="h4" sx={{ mb: 1 }}>
          Avaliação do atendimento
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Rating
            value={occurrence.rating.score}
            readOnly
            aria-label={`Nota ${occurrence.rating.score} de 5`}
          />
          <Typography variant="body2">{LABELS[occurrence.rating.score]}</Typography>
        </Box>
        {occurrence.rating.comment && (
          <Typography sx={{ mt: 1 }}>{occurrence.rating.comment}</Typography>
        )}
      </Box>
    );
  }

  if (!occurrence.permissions.canRate) return null;

  return (
    <Box component="section" sx={{ pt: 2.5, borderTop: `2px solid ${palette.ink}` }}>
      <Typography variant="h3">Como foi o atendimento?</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Sua avaliação ajuda a equipe a melhorar.
      </Typography>
      <RatingForm occurrenceId={occurrence.id} />
    </Box>
  );
}

export function RatingForm({
  occurrenceId,
  onRated,
  autoFocus = false,
}: {
  occurrenceId: string;
  onRated?: () => void;
  autoFocus?: boolean;
}) {
  const rate = useRate(occurrenceId);
  const [score, setScore] = useState<number | null>(null);
  const [hover, setHover] = useState(-1);
  const [comment, setComment] = useState('');

  return (
    <>
      {rate.isError && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {errorMessage(rate.error)}
        </Alert>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Rating
          name={`nota-${occurrenceId}`}
          size="large"
          value={score}
          autoFocus={autoFocus}
          onChange={(_event, value) => setScore(value)}
          onChangeActive={(_event, value) => setHover(value)}
        />
        <Typography variant="body2">
          {LABELS[hover !== -1 ? hover : (score ?? 0)] ?? 'Escolha uma nota'}
        </Typography>
      </Box>
      <TextField
        label="Comentário (opcional)"
        placeholder="O que funcionou bem ou o que poderia melhorar?"
        multiline
        minRows={2}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 1000 } }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
        <Button
          variant="contained"
          disabled={!score || rate.isPending}
          onClick={() =>
            score &&
            rate.mutate(
              { score, comment: comment.trim() || undefined },
              { onSuccess: () => onRated?.() },
            )
          }
        >
          {rate.isPending ? 'Enviando…' : 'Enviar avaliação'}
        </Button>
      </Box>
    </>
  );
}
