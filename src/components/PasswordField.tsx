import { forwardRef, useState } from 'react';
import { Box, IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import { PASSWORD_RULES } from '../auth/passwordRules';
import { palette } from '../theme';

type Props = TextFieldProps & {
  showRules?: boolean;
  value?: string;
};

export const PasswordField = forwardRef<HTMLDivElement, Props>(function PasswordField(
  { showRules = false, value = '', helperText, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const rulesId = props.id ? `${props.id}-regras` : undefined;

  return (
    <Box ref={ref}>
      <TextField
        {...props}
        value={value}
        type={visible ? 'text' : 'password'}
        helperText={helperText}
        slotProps={{
          ...props.slotProps,
          htmlInput: { 'aria-describedby': rulesId },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  edge="end"
                  onClick={() => setVisible((current) => !current)}
                  aria-label={visible ? 'Esconder senha' : 'Mostrar senha'}
                >
                  {visible ? (
                    <VisibilityOffOutlinedIcon fontSize="small" />
                  ) : (
                    <VisibilityOutlinedIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      {showRules && (
        <Box
          component="ul"
          id={rulesId}
          aria-label="Requisitos da senha"
          sx={{
            listStyle: 'none',
            m: 0,
            mt: 1,
            p: 0,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            columnGap: 2,
            rowGap: 0.5,
          }}
        >
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(value);
            return (
              <Box
                component="li"
                key={rule.id}
                aria-label={`${rule.label}: ${ok ? 'atendido' : 'pendente'}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  fontSize: 13,
                  color: ok ? palette.stamp.RESOLVIDA : 'text.secondary',
                  fontWeight: ok ? 600 : 400,
                }}
              >
                {ok ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: 16 }} aria-hidden />
                ) : (
                  <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 16 }} aria-hidden />
                )}
                {rule.label}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
});
