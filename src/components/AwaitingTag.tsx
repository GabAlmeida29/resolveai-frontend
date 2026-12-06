import { Box } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { palette } from '../theme';

export function AwaitingTag({ forRequester = false }: { forRequester?: boolean }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: 0.75,
        py: '1px',
        borderRadius: '4px',
        bgcolor: palette.awaitingTint,
        color: palette.awaiting,
        fontSize: 12.5,
        fontWeight: 600,
        lineHeight: 1.5,
        whiteSpace: 'nowrap',
      }}
    >
      <ForumOutlinedIcon aria-hidden sx={{ fontSize: 14 }} />
      {forRequester ? 'Sua resposta é necessária' : 'Aguardando solicitante'}
    </Box>
  );
}
