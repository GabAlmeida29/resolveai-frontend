# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Solicitante:** qualquer pessoa ligada a uma organização (condomínio, empresa, bairro ou instituição) que encontra um problema no espaço físico (lâmpada queimada, vazamento, equipamento quebrado, falha de acessibilidade) e quer registrá-lo e acompanhar até a solução. Usa principalmente no computador.
- **Gestor:** quem responde pela manutenção do espaço. Recebe as ocorrências, faz a triagem, define prioridade e responsável, conduz o atendimento e registra a solução. Usa no computador, em sessões de trabalho.

O produto é genérico: não deve puxar vocabulário ou exemplos de um único tipo de organização.

## Product Purpose

Substituir mensagens, e-mails e conversas informais por um registro único de ocorrências com status, responsável, prioridade e histórico auditável. Sucesso: o solicitante sabe sempre em que pé está o que registrou; o gestor enxerga o que fazer primeiro; cada mudança de status fica registrada com quem, quando e por quê.

## Positioning

Projeto acadêmico (Hackathon FIAP, Fase 5 da pós em Full Stack Development). A diferença está no ciclo de vida rígido e transparente: cinco estados com transições controladas, histórico obrigatório em toda mudança, solução registrada e avaliação do solicitante ao final.

## Operating Context

- Avaliado em apresentação do hackathon (vídeo/demonstração), por avaliadores que veem o fluxo completo dos dois perfis.
- A apresentação deve mostrar os três pilares com o mesmo peso: rapidez para registrar, controle do gestor e transparência do status.
- Dados de demonstração vêm do seed da API (4 usuários, 12 ocorrências).

## Capabilities and Constraints

- Ocorrência: título, descrição, categoria, local (texto), uma foto opcional (JPEG/PNG/WEBP até 5 MB), prioridade (Baixa, Média, Alta, Urgente), status, responsável, solução, comentários, histórico e avaliação (1 a 5).
- Status: Aberta → Em análise → Em atendimento → Resolvida; Cancelada a partir de qualquer estado não final. Cancelar exige motivo; resolver exige solução.
- Solicitante vê só as próprias ocorrências e só pode cancelar enquanto Aberta. Gestor vê todas e conduz o atendimento.
- A API devolve `permissions` por ocorrência; a interface só mostra as ações permitidas.
- Painel do gestor: totais por status, prioridade e categoria, tempo médio de resolução, nota média, abertas há mais de 7 dias, sem responsável e série semanal.
- Stack fixa: React 18 + TypeScript + Vite + MUI 6 + MUI X 7, TanStack Query, React Hook Form + Zod. Interface em pt-BR.

## Evidence on Hand

- Dados de demonstração do seed (sintéticos). Não existem clientes, depoimentos, métricas reais ou logotipo oficial; nada disso deve ser inventado.

## Product Principles

1. O status é a informação principal de toda tela: quem olha sabe em que pé está e qual é o próximo passo.
2. Registrar um problema deve ser rápido e sem atrito.
3. O gestor decide o que atender primeiro a partir do que a tela mostra, sem precisar abrir cada item.
4. Toda mudança é rastreável: quem, quando e por quê.
5. A interface mostra só o que o usuário pode fazer.

## Accessibility & Inclusion

Contraste AA, navegação por teclado com foco visível e textos claros em pt-BR para qualquer público.
