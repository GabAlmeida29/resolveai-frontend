import { useMemo, useState, type ReactNode } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  ButtonBase,
  Chip,
  FormHelperText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { useCategories, useCreateOccurrence, useOccurrences } from '../../api/hooks';
import { errorMessage } from '../../api/client';
import type { Priority } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../components/Feedback';
import { ImagePicker } from '../../components/ImagePicker';
import { PriorityMark } from '../../components/StatusChip';
import { PRIORITIES, PRIORITY, PRIORITY_GUIDE } from '../../constants/labels';
import { palette } from '../../theme';
import { categoryMeta, COMMON_AREAS } from './categoryMeta';

const schema = z
  .object({
    categoryId: z.string().min(1, 'Escolha o tipo de problema'),
    title: z
      .string()
      .trim()
      .min(5, 'Use pelo menos 5 caracteres')
      .max(120, 'Use no máximo 120 caracteres'),
    description: z
      .string()
      .trim()
      .min(10, 'Descreva com pelo menos 10 caracteres')
      .max(2000, 'Use no máximo 2000 caracteres'),
    area: z.string().trim().min(2, 'Informe a área ou o bloco').max(80),
    spot: z.string().trim().max(110, 'Use no máximo 110 caracteres'),
    priority: z.enum(['BAIXA', 'MEDIA', 'ALTA', 'URGENTE']),
  })
  .refine((data) => `${data.area}, ${data.spot}`.length <= 200, {
    message: 'Local muito longo',
    path: ['spot'],
  });

type FormData = z.infer<typeof schema>;

const joinLocation = (area: string, spot: string) =>
  [area.trim(), spot.trim()].filter(Boolean).join(', ');

function Step({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const id = `etapa-${number}`;
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '40px 1fr' },
        columnGap: 2,
        pt: 3,
        borderTop: `1px solid ${palette.ruleStrong}`,
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', sm: 'grid' },
          placeItems: 'center',
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: `1.5px solid ${palette.graphite}`,
          fontWeight: 700,
          fontSize: 14,
        }}
      >
        {number}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h3" id={id}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, mb: 2.5 }}>
          {description}
        </Typography>
        {children}
      </Box>
    </Box>
  );
}

const optionCard = (selected: boolean) =>
  ({
    display: 'flex',
    justifyContent: 'flex-start',
    textAlign: 'left',
    gap: 1.25,
    px: 1.75,
    py: 1.5,
    borderRadius: '6px',
    border: '1.5px solid',
    borderColor: selected ? palette.ink : palette.rule,
    bgcolor: selected ? palette.inkTint : palette.sheet,
    color: 'text.primary',
    transition: 'border-color 120ms, background-color 120ms',
    '&:hover': { borderColor: selected ? palette.ink : palette.graphiteMute },
    '&.Mui-focusVisible': { outline: `2px solid ${palette.ink}`, outlineOffset: 2 },
  }) as const;

export function NewOccurrencePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: categories = [], isLoading: loadingCategories } = useCategories();
  const { data: mine } = useOccurrences({ page: 1, size: 30, sort: 'createdAt:desc' });
  const create = useCreateOccurrence();
  const [image, setImage] = useState<File | null>(null);
  const { register, handleSubmit, control, formState, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryId: '',
      title: '',
      description: '',
      area: '',
      spot: '',
      priority: 'MEDIA',
    },
  });
  const values = watch();
  const category = categories.find((item) => item.id === values.categoryId);
  const suggestions = category ? categoryMeta(category.name).suggestions : [];

  const recentPlaces = useMemo(() => {
    const own = (mine?.data ?? []).filter((occ) => occ.requester.id === user?.id);
    return [...new Set(own.map((occ) => occ.locationText))].slice(0, 4);
  }, [mine, user]);

  const onSubmit = handleSubmit(async ({ area, spot, ...rest }) => {
    try {
      const created = await create.mutateAsync({
        ...rest,
        locationText: joinLocation(area, spot),
        image,
      });
      navigate(`/ocorrencias/${created.id}`, { state: { created: true } });
    } catch {
      return;
    }
  });

  const location = joinLocation(values.area, values.spot);

  return (
    <>
      <PageHeader
        title="Registrar ocorrência"
        description="Quatro passos rápidos. Quanto mais claro o relato, mais rápido a equipe resolve."
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
          gap: { xs: 4, lg: 6 },
          alignItems: 'start',
        }}
      >
        <Box component="form" onSubmit={onSubmit} noValidate>
          <Stack spacing={4}>
            {create.isError && <Alert severity="error">{errorMessage(create.error)}</Alert>}

            <Step
              number={1}
              title="O que aconteceu?"
              description="Escolha o tipo de problema e descreva em poucas palavras."
            >
              <Controller
                name="categoryId"
                control={control}
                render={({ field, fieldState }) => (
                  <Box role="radiogroup" aria-label="Tipo de problema" sx={{ mb: 3 }}>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: 'repeat(2, 1fr)',
                          sm: 'repeat(3, 1fr)',
                          md: 'repeat(4, 1fr)',
                        },
                        gap: 1,
                      }}
                    >
                      {loadingCategories && (
                        <Typography color="text.secondary">Carregando tipos…</Typography>
                      )}
                      {categories.map((item) => {
                        const selected = field.value === item.id;
                        return (
                          <ButtonBase
                            key={item.id}
                            role="radio"
                            aria-checked={selected}
                            onClick={() => field.onChange(item.id)}
                            sx={{
                              ...optionCard(selected),
                              alignItems: 'center',
                              fontWeight: 600,
                              fontSize: 14,
                              '& svg': { color: selected ? palette.ink : palette.graphiteSoft },
                            }}
                          >
                            {categoryMeta(item.name).icon}
                            {item.name}
                          </ButtonBase>
                        );
                      })}
                    </Box>
                    {fieldState.error && (
                      <FormHelperText error>{fieldState.error.message}</FormHelperText>
                    )}
                  </Box>
                )}
              />

              <TextField
                label="Título"
                placeholder="Ex.: Lâmpada queimada no hall do bloco B"
                {...register('title')}
                error={!!formState.errors.title}
                helperText={formState.errors.title?.message ?? `${values.title.length}/120`}
                slotProps={{ htmlInput: { maxLength: 120 } }}
              />
              {suggestions.length > 0 && (
                <Box
                  sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 1 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Sugestões:
                  </Typography>
                  {suggestions.map((text) => (
                    <Chip
                      key={text}
                      label={text}
                      size="small"
                      variant="outlined"
                      onClick={() => setValue('title', text, { shouldValidate: true })}
                    />
                  ))}
                </Box>
              )}

              <TextField
                label="Descrição"
                multiline
                minRows={4}
                sx={{ mt: 3 }}
                placeholder={
                  'O que está acontecendo?\nDesde quando?\nAlguém corre risco ou está sem acesso a algo?'
                }
                {...register('description')}
                error={!!formState.errors.description}
                helperText={
                  formState.errors.description?.message ?? `${values.description.length}/2000`
                }
                slotProps={{ htmlInput: { maxLength: 2000 } }}
              />
            </Step>

            <Step
              number={2}
              title="Onde está o problema?"
              description="Informe a área e, se puder, um ponto de referência para a equipe chegar direto."
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1.3fr' },
                  gap: 2,
                }}
              >
                <Controller
                  name="area"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Autocomplete
                      freeSolo
                      options={COMMON_AREAS}
                      value={field.value}
                      onChange={(_event, value) => field.onChange(value ?? '')}
                      inputValue={field.value}
                      onInputChange={(_event, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          inputRef={field.ref}
                          onBlur={field.onBlur}
                          label="Área ou bloco"
                          placeholder="Escolha ou digite"
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                        />
                      )}
                    />
                  )}
                />
                <TextField
                  label="Ponto de referência (opcional)"
                  placeholder="Ex.: 2º andar, ao lado do elevador"
                  {...register('spot')}
                  error={!!formState.errors.spot}
                  helperText={formState.errors.spot?.message}
                />
              </Box>
              {recentPlaces.length > 0 && (
                <Box
                  sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 1.5 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Locais que você já usou:
                  </Typography>
                  {recentPlaces.map((place) => (
                    <Chip
                      key={place}
                      label={place}
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        const [area, ...rest] = place.split(', ');
                        setValue('area', area, { shouldValidate: true });
                        setValue('spot', rest.join(', '), { shouldValidate: true });
                      }}
                    />
                  ))}
                </Box>
              )}
            </Step>

            <Step
              number={3}
              title="Qual a urgência?"
              description="Escolha a que mais se parece com a situação. A equipe pode ajustar depois da análise."
            >
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Box
                    role="radiogroup"
                    aria-label="Urgência"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 1.25,
                    }}
                  >
                    {PRIORITIES.map((priority: Priority) => {
                      const selected = field.value === priority;
                      const guide = PRIORITY_GUIDE[priority];
                      return (
                        <ButtonBase
                          key={priority}
                          role="radio"
                          aria-checked={selected}
                          aria-label={`${PRIORITY[priority].label}: ${guide.summary}`}
                          onClick={() => field.onChange(priority)}
                          sx={{
                            ...optionCard(selected),
                            flexDirection: 'column',
                            alignItems: 'stretch',
                            gap: 0.5,
                            ...(priority === 'URGENTE' &&
                              selected && { borderColor: palette.urgent }),
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <PriorityMark priority={priority} />
                            {selected && (
                              <CheckIcon fontSize="small" sx={{ color: palette.ink }} aria-hidden />
                            )}
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {guide.summary}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Ex.: {guide.examples}
                          </Typography>
                        </ButtonBase>
                      );
                    })}
                  </Box>
                )}
              />
              {values.priority === 'URGENTE' && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  Se alguém corre perigo agora, avise também a portaria ou ligue para os serviços de
                  emergência.
                </Alert>
              )}
            </Step>

            <Step
              number={4}
              title="Tem uma foto?"
              description="Opcional, mas ajuda a equipe a entender o problema antes de ir até o local."
            >
              <ImagePicker value={image} onChange={setImage} />
            </Step>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, pt: 1 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={formState.isSubmitting}
              >
                {formState.isSubmitting ? 'Registrando…' : 'Registrar ocorrência'}
              </Button>
              <Button component={RouterLink} to="/ocorrencias" size="large">
                Cancelar
              </Button>
            </Box>
          </Stack>
        </Box>

        <Box
          component="aside"
          aria-label="Prévia da ocorrência"
          sx={{ position: 'sticky', top: 96, display: { xs: 'none', lg: 'grid' }, gap: 3 }}
        >
          <Box sx={{ pt: 2.5, borderTop: `2px solid ${palette.graphite}` }}>
            <Typography variant="h4" sx={{ mb: 1.5 }}>
              Como a equipe vai ver
            </Typography>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
              {values.title.trim() || 'Título da ocorrência'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {[category?.name ?? 'Tipo', location || 'local'].join(', ')}
            </Typography>
            <Box sx={{ mt: 1.25 }}>
              <PriorityMark priority={values.priority} />
            </Box>
            {image && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Com foto anexada
              </Typography>
            )}
          </Box>
          <Box sx={{ pt: 2.5, borderTop: `1px solid ${palette.ruleStrong}` }}>
            <Typography variant="h4" sx={{ mb: 1 }}>
              Depois de registrar
            </Typography>
            <Box
              component="ol"
              sx={{
                m: 0,
                pl: 2.5,
                display: 'grid',
                gap: 0.75,
                color: 'text.secondary',
                fontSize: 14,
              }}
            >
              <li>Você recebe um protocolo para acompanhar.</li>
              <li>Um gestor analisa e define quem vai atender.</li>
              <li>Se precisarem de mais detalhes, a pergunta chega aqui.</li>
              <li>Quando resolverem, você avalia o atendimento.</li>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}
