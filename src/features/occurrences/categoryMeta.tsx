import type { ReactNode } from 'react';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import AccessibleOutlinedIcon from '@mui/icons-material/AccessibleOutlined';
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import ElevatorOutlinedIcon from '@mui/icons-material/ElevatorOutlined';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

interface CategoryMeta {
  icon: ReactNode;
  suggestions: string[];
}

const META: Record<string, CategoryMeta> = {
  Iluminação: {
    icon: <LightbulbOutlinedIcon />,
    suggestions: ['Lâmpada queimada', 'Luz piscando', 'Área sem iluminação à noite'],
  },
  Vazamento: {
    icon: <WaterDropOutlinedIcon />,
    suggestions: ['Vazamento no teto', 'Cano pingando', 'Infiltração na parede'],
  },
  Acessibilidade: {
    icon: <AccessibleOutlinedIcon />,
    suggestions: ['Rampa bloqueada', 'Corrimão solto', 'Piso tátil danificado'],
  },
  Limpeza: {
    icon: <CleaningServicesOutlinedIcon />,
    suggestions: ['Lixo acumulado', 'Lixeira quebrada', 'Área precisando de limpeza'],
  },
  Segurança: {
    icon: <ShieldOutlinedIcon />,
    suggestions: ['Portão não fecha', 'Câmera desligada', 'Fechadura com defeito'],
  },
  Equipamento: {
    icon: <ElevatorOutlinedIcon />,
    suggestions: ['Elevador parado', 'Interfone sem som', 'Equipamento da academia quebrado'],
  },
  Manutenção: {
    icon: <BuildOutlinedIcon />,
    suggestions: ['Porta emperrada', 'Reboco caindo', 'Piso solto'],
  },
};

const FALLBACK: CategoryMeta = { icon: <MoreHorizIcon />, suggestions: [] };

export const categoryMeta = (name: string) => META[name] ?? FALLBACK;

export const COMMON_AREAS = [
  'Bloco A',
  'Bloco B',
  'Bloco C',
  'Portaria',
  'Hall de entrada',
  'Garagem',
  'Elevadores',
  'Escadas',
  'Corredor',
  'Área de lazer',
  'Playground',
  'Piscina',
  'Academia',
  'Salão de festas',
  'Área externa',
  'Minha unidade',
];
