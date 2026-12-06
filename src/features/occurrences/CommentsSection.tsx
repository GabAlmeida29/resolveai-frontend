import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useAddComment, useComments } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import { ROLE } from '../../constants/labels';
import { formatDateTime } from '../../constants/format';
import { palette } from '../../theme';
import { REPLY_FIELD_ID } from './AwaitingNotice';

export function CommentsSection({
  occurrenceId,
  canComment,
  canRequestReply = false,
  replyExpected = false,
}: {
  occurrenceId: string;
  canComment: boolean;
  canRequestReply?: boolean;
  replyExpected?: boolean;
}) {
  const { data: comments = [], isLoading } = useComments(occurrenceId);
  const add = useAddComment(occurrenceId);
  const [content, setContent] = useState('');
  const [ask, setAsk] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) return;
    try {
      await add.mutateAsync({ content: content.trim(), askRequester: canRequestReply && ask });
      setContent('');
      setAsk(false);
    } catch {
      return;
    }
  };

  return (
    <Box component="section" aria-labelledby="comentarios">
      <Typography variant="h3" id="comentarios" sx={{ mb: 1.5 }}>
        Comentários
      </Typography>
      {!isLoading && comments.length === 0 && (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Nenhum comentário ainda.
        </Typography>
      )}
      <Stack component="ol" sx={{ listStyle: 'none', p: 0, m: 0, mb: 2.5 }}>
        {comments.map((comment) => {
          const manager = comment.author.role === 'GESTOR';
          return (
            <Box
              component="li"
              key={comment.id}
              sx={{
                py: 1.75,
                borderBottom: `1px solid ${palette.rule}`,
                '&:first-of-type': { pt: 0 },
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                <Box
                  component="span"
                  sx={{ fontWeight: 600, color: manager ? palette.ink : 'text.primary' }}
                >
                  {comment.author.name}
                </Box>{' '}
                ({ROLE[comment.author.role].toLowerCase()}), {formatDateTime(comment.createdAt)}
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', maxWidth: '70ch' }}>
                {comment.content}
              </Typography>
            </Box>
          );
        })}
      </Stack>
      {canComment ? (
        <Box component="form" onSubmit={submit}>
          {add.isError && (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {errorMessage(add.error)}
            </Alert>
          )}
          <TextField
            id={REPLY_FIELD_ID}
            label={replyExpected ? 'Escreva sua resposta para a equipe' : 'Escreva um comentário'}
            multiline
            minRows={2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            inputProps={{ maxLength: 1000 }}
          />
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              mt: 1,
            }}
          >
            {canRequestReply ? (
              <FormControlLabel
                control={
                  <Checkbox checked={ask} onChange={(event) => setAsk(event.target.checked)} />
                }
                label="Pedir resposta ao solicitante"
                slotProps={{ typography: { variant: 'body2', fontWeight: 500 } }}
              />
            ) : (
              <span />
            )}
            <Button
              type="submit"
              variant={replyExpected || ask ? 'contained' : 'outlined'}
              disabled={!content.trim() || add.isPending}
            >
              {add.isPending
                ? 'Enviando…'
                : ask
                  ? 'Enviar pergunta'
                  : replyExpected
                    ? 'Enviar resposta'
                    : 'Comentar'}
            </Button>
          </Box>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Ocorrências canceladas não recebem novos comentários.
        </Typography>
      )}
    </Box>
  );
}
