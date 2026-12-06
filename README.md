# resolveai-frontend

[![CI/CD](https://github.com/GabAlmeida29/resolveai-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/GabAlmeida29/resolveai-frontend/actions/workflows/ci.yml)

Interface web do **Resolve Aí**, a plataforma de gestão de ocorrências do Hackathon da Fase 5 (FIAP Full Stack Development).

Stack: React 18 · TypeScript · Vite · MUI 6 + MUI X (DataGrid e Charts) · React Router · TanStack Query · React Hook Form + Zod · Vitest + Testing Library + MSW · Playwright

## Rodando localmente

Pré-requisitos: Node 20+ e a API rodando em `http://localhost:3333` (veja o `resolveai-api`).

```bash
cp .env.example .env
npm install
npm run dev
```

Acesse http://localhost:5173.

### Sem backend (modo demonstração)

```bash
VITE_MOCK_API=true npm run dev
```

A API é simulada no navegador com MSW, com dados de exemplo. Os dados voltam ao estado inicial quando a página é recarregada.

### Em Docker

```bash
docker build -t resolveai-frontend --build-arg VITE_API_URL=http://localhost:3333 .
docker run -p 5173:80 resolveai-frontend
```

## Credenciais de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Gestor | gestor@resolveai.com | 123456 |
| Solicitante | joao@resolveai.com | 123456 |

## Telas

| Rota | Perfil | O que faz |
|---|---|---|
| `/entrar`, `/cadastro` | público | Login e criação de conta (sempre como solicitante) |
| `/ocorrencias` | ambos | Solicitante: lista das próprias ocorrências. Gestor: tabela com filtros, ordenação e paginação no servidor |
| `/ocorrencias/nova` | ambos | Registro com categoria, local e foto (JPEG, PNG ou WEBP de até 5 MB) |
| `/ocorrencias/:id` | dono ou gestor | Detalhe, linha do tempo do status, comentários, avaliação; ações conforme o perfil |
| `/painel` | gestor | Indicadores, alertas e gráficos |

As ações de cada tela vêm do campo `permissions` que a API devolve. O front não replica regras de negócio: só mostra o que o usuário logado pode fazer.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npx vite preview` | Build de produção e pré-visualização |
| `npm run typecheck` / `npm run lint` | Tipos e ESLint |
| `npm test` / `npm run test:cov` | Testes de componentes e fluxos (MSW) / com cobertura |
| `npm run e2e` | Playwright contra a API real (sobe o front automaticamente) |

## Testes

- **Componentes e fluxos** (`src/tests`): login, cadastro, permissões por perfil, registro de ocorrência, ciclo completo de status com validações, comentários, avaliação, conflito de concorrência, erro de rede e sessão expirada. A API é simulada com MSW.
- **E2E** (`e2e/`): o solicitante registra uma ocorrência com foto, o gestor prioriza e resolve, e o solicitante avalia, tudo contra a API e o PostgreSQL reais.

Para rodar o E2E localmente, suba a API (`docker compose up -d` no `resolveai-api`), instale o navegador uma vez (`npx playwright install chromium`) e rode `npm run e2e`.

## CI/CD

O workflow `.github/workflows/ci.yml` tem três jobs:

1. **test**: typecheck, lint, testes com cobertura e build.
2. **e2e**: baixa o repositório da API, sobe banco e API com Docker Compose e roda o Playwright.
3. **deploy** (só na `main`): dispara o deploy do commit no Render (Static Site) e confere `/version.txt`.

Configuração no GitHub: secret `RENDER_DEPLOY_HOOK_URL` e variável `APP_URL`.
