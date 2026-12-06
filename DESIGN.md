---
name: Resolve Aí
description: Registro de ocorrências como uma prancheta de vistoria que ganha carimbos.
colors:
  paper: "#F3F5F7"
  sheet: "#FFFFFF"
  graphite: "#23272B"
  graphite-soft: "#596067"
  graphite-mute: "#8A9097"
  rule: "#D8DDE2"
  rule-strong: "#BFC6CD"
  rail: "#2B3035"
  rail-text: "#E6E8E4"
  ink: "#1F48B5"
  ink-dark: "#183A93"
  ink-tint: "#E4EAF8"
  serial: "#C0261E"
  stamp-aberta: "#A35F00"
  stamp-em-analise: "#6A3EA8"
  stamp-em-atendimento: "#1F48B5"
  stamp-resolvida: "#1C7547"
  stamp-cancelada: "#6B7076"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "38px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
  title-sm:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  figure:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  body:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  body-sm:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    letterSpacing: "0em"
  serial:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.02em"
    fontFeature: "tnum"
  stamp:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.06em"
rounded:
  stamp-sm: "4px"
  stamp: "5px"
  base: "6px"
  dialog: "12px"
  sheet: "16px"
  pill: "999px"
spacing:
  "1": "8px"
  "1.5": "12px"
  "2": "16px"
  "2.5": "20px"
  "3": "24px"
  "4": "32px"
  "5": "40px"
  "6": "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.base}"
    padding: "6px 16px"
    height: "38px"
  button-primary-hover:
    backgroundColor: "{colors.ink-dark}"
    textColor: "{colors.sheet}"
  button-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.base}"
    padding: "6px 16px"
    height: "38px"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.base}"
    padding: "6px 8px"
  button-danger-text:
    backgroundColor: "transparent"
    textColor: "{colors.serial}"
    typography: "{typography.label}"
    rounded: "{rounded.base}"
    padding: "6px 10px"
  input-outlined:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.graphite}"
    typography: "{typography.body}"
    rounded: "{rounded.base}"
  input-ruled:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    rounded: "0px"
    padding: "0 0 4px 0"
  stamp-small:
    textColor: "{colors.stamp-em-atendimento}"
    rounded: "{rounded.stamp-sm}"
    padding: "1px 6px"
  stamp-medium:
    textColor: "{colors.stamp-em-atendimento}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "3px 10px"
  stamp-large:
    textColor: "{colors.stamp-resolvida}"
    rounded: "{rounded.stamp}"
    padding: "6px 14px"
  stamp-pending:
    backgroundColor: "transparent"
    rounded: "{rounded.stamp}"
    padding: "6px 10px"
  nav-rail:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-text}"
    width: "232px"
  nav-rail-item:
    textColor: "{colors.rail-text}"
    rounded: "{rounded.base}"
    padding: "7px 16px"
  protocol-serial:
    textColor: "{colors.serial}"
    typography: "{typography.serial}"
---

# Design System: Resolve Aí

## Overview

**Creative North Star: "A Prancheta de Vistoria"**

Cada ocorrência é um formulário de vistoria preso numa prancheta: papel limpo, texto em grafite, anotações a caneta azul, número de protocolo impresso em vermelho como num bloco numerado, e o andamento registrado com carimbos de borracha. A interface não decora o registro; ela o preenche. A hierarquia vem do tipo, do espaço e de réguas finas, não de caixas.

A densidade é de ferramenta de trabalho: tabela compacta para o gestor, leitura em coluna para o solicitante, tudo em uma única família tipográfica (Archivo) com números tabulares. O único gesto expressivo do sistema é o carimbo de status: selo de moldura dupla, levemente torto, com data, que "desce" sobre o papel quando uma mudança é confirmada. Todo o resto é contido para que o carimbo fale.

Rejeições confirmadas: títulos em fonte condensada, composição e cores de template de helpdesk, e excesso de caixas, bordas e cartões. Chips coloridos preenchidos não representam status; o carimbo representa.

**Key Characteristics:**
- Papel branco frio como chão, folha branca pura só onde há algo a preencher ou destacar ao passar o mouse.
- Separação por réguas de 1px e espaço; seções do painel lateral abertas por uma régua grossa de 2px.
- Uma família (Archivo 400/500/600/700), números tabulares em todo o corpo.
- Status sempre como carimbo em tinta própria, nunca como chip preenchido.
- Protocolo em vermelho de numeração; vermelho também marca o que pede atenção (sem responsável, urgente, atrasadas).
- Trilho lateral em grafite escuro, a única superfície escura do sistema.

## Colors

Uma paleta de escritório: neutros grafite levemente azulados sobre papel frio, uma caneta azul para agir, um vermelho de numeração para identificar e alertar, e cinco tintas de carimbo que pertencem exclusivamente ao status.

### Primary
- **Azul-Caneta** (ink): botões principais, links, foco, caret, comentários do gestor e a nota manuscrita do histórico. É a cor de quem escreve e age.
- **Azul-Caneta Fundo** (ink-dark): estado hover/pressionado do botão principal.
- **Azul-Caneta Lavado** (ink-tint): seleção de texto e item selecionado em listas; nunca como fundo de seção.

### Secondary
- **Vermelho de Numeração** (serial): número de protocolo (lista e cabeçalho do detalhe), "Sem responsável", prioridade Urgente, indicadores em alerta, ações destrutivas (cancelar) e erros. Vermelho é sempre texto ou traço fino, nunca preenchimento de área.

### Tertiary
- **Tintas de Carimbo** (stamp-aberta âmbar, stamp-em-analise violeta, stamp-em-atendimento azul, stamp-resolvida verde, stamp-cancelada cinza): reservadas ao status. Aparecem no carimbo, nas barras e linhas do relatório que representam status, e no título "Solução aplicada" (verde de resolvida). O azul de "Em atendimento" é o mesmo da caneta por decisão; as demais tintas não se usam para nada que não seja status.

### Neutral
- **Papel Frio** (paper): fundo de toda a aplicação e do cabeçalho da tabela.
- **Folha** (sheet): campos de formulário, hover de linha da fila, folha do login e diálogos.
- **Grafite** (graphite): texto principal, títulos, régua grossa de seção, barras de prioridade ativas, série de categorias no relatório.
- **Grafite Suave** (graphite-soft): texto secundário, rótulos de indicadores, cabeçalhos de coluna, rótulos de eixo.
- **Grafite Apagado** (graphite-mute): apenas estado desabilitado. Tem 2,95:1 sobre o papel; não serve para texto que precise ser lido.
- **Régua** (rule): divisórias entre linhas, fatos e etapas; barras de prioridade inativas.
- **Régua Forte** (rule-strong): bordas de campo e botão contornado, régua de abertura da tabela, do resumo da fila e do cabeçalho do detalhe; traço do carimbo pendente.
- **Trilho** (rail) e **Texto do Trilho** (rail-text): navegação lateral e barra superior no celular (10,8:1).

### Named Rules
**The Stamp Ink Rule.** As tintas de carimbo significam status e só status. Uma tinta de carimbo fora de um carimbo precisa representar o mesmo status que nomeia.

**The Red Number Rule.** Vermelho identifica (protocolo) ou alerta (sem responsável, urgente, atrasada, cancelar). Sempre como texto ou traço, nunca como fundo.

**The Cool Paper Rule.** O chão é papel frio; a folha branca aparece só onde se escreve (campos), onde se aponta (hover de linha) ou onde algo flutua (diálogo, login).

## Typography

**Display Font:** Archivo (com system-ui, -apple-system, Segoe UI)
**Body Font:** Archivo (mesma família)

**Character:** Uma grotesca larga e sóbria em quatro pesos faz todo o trabalho; a hierarquia vem de peso 600 e tamanho, com espaçamento levemente negativo nos títulos. Números tabulares em todo o corpo para que protocolos, datas e contagens alinhem em coluna.

### Hierarchy
- **Display** (600, 38px no desktop / 28px no celular, 1.15, -0.025em): só a frase de abertura do login.
- **Headline** (600, 1.75rem, 1.2, -0.02em): título de página e título da ocorrência no detalhe; usa `text-wrap: balance`.
- **Headline Sm** (600, 1.5rem, 1.25): título da folha de login/cadastro.
- **Title** (600, 1.125rem, 1.3): títulos de seção (Descrição, Andamento, Comentários, painéis do relatório) e título de diálogo.
- **Title Sm** (600, 1rem, 1.35): subtítulo raro (avaliação já registrada).
- **Figure** (600, 26px, 1.25, -0.02em): números do resumo da fila.
- **Body** (400, 0.9375rem, 1.6): texto corrido, descrições, comentários; limite de 70ch.
- **Body Sm** (400, 0.8125rem, 1.55): metadados, rótulos de fatos e indicadores, autor e data.
- **Label** (600, 0.875rem, sem caixa alta): botões e abas.
- **Serial** (600, 13px, 0.02em): protocolo `#XXXXXXXX` na fila; no cabeçalho do detalhe sobe para 20px com 0.04em, precedido de "Nº" a 13px/500.
- **Stamp** (700, 12.5px; 11.5px pequeno; 15px grande; 0.06em, caixa alta): exclusivo do carimbo.

### Named Rules
**The One Family Rule.** Archivo e nada mais. Hierarquia por peso e tamanho, nunca por uma segunda família ou por fonte condensada.

**The Stamp Caps Rule.** Caixa alta espaçada pertence ao carimbo, porque é como um carimbo de borracha se escreve. Rótulos, títulos e botões ficam em caixa normal.

## Layout

Aplicação com trilho fixo à esquerda (232px) e área principal centrada com largura máxima de 1200px, recuo horizontal de 16 / 24 / 40px (xs / sm / md) e 36px no topo do desktop. Abaixo de md (900px) o trilho vira gaveta temporária e uma barra superior escura de 56px assume o logo e o botão de menu.

Ritmo sobre a grade de 8px do MUI: 8, 12, 16, 20, 24, 32, 40, 48px. Cabeçalho de página com título à esquerda e ação principal alinhada à base à direita, 28px antes do conteúdo.

- **Fila (gestor, ≥ md):** resumo da fila em uma linha de cinco indicadores separados por réguas verticais (2 / 3 / 5 colunas em xs / sm / lg), filtros em linha, tabela densa com altura de linha automática.
- **Lista (solicitante ou < md):** linhas em grade `96px 1fr auto` (protocolo, texto, carimbo) que empilham no celular.
- **Detalhe:** cabeçalho com título à esquerda e protocolo + carimbo grande à direita, fechado por régua forte; corpo em duas colunas `1fr 380px` a partir de lg (48px de vão), com o painel lateral subindo para o topo em telas menores.
- **Formulário:** coluna única de até 720px, 32px entre campos; categoria e local lado a lado a partir de sm.
- **Login:** duas colunas `1fr 420px` até 1040px, mensagem e carimbos de exemplo à esquerda, folha à direita.

## Elevation & Depth

O sistema é plano. Profundidade vem de tom (papel frio contra folha branca) e de réguas, não de sombra. Papéis e botões têm elevação zero por padrão. Sombra aparece só no que realmente flutua sobre a página: o diálogo modal e a folha de login, que é a única superfície isolada da aplicação.

### Shadow Vocabulary
- **Diálogo** (`box-shadow: 0 18px 48px rgba(35,39,43,0.18)`): diálogos de mudança de status.
- **Folha de login** (`box-shadow: 0 1px 2px rgba(35,39,43,0.06), 0 12px 32px rgba(35,39,43,0.08)`): só a folha de entrar/cadastrar.

### Named Rules
**The Flat Paper Rule.** Conteúdo dentro da aplicação nunca ganha sombra nem cartão. Se uma seção precisa se separar, ela recebe uma régua, não uma caixa.

## Shapes

Cantos discretos e retos no espírito de papelaria: 6px para botões, campos e itens de navegação; 5px (4px no pequeno) para o carimbo; 12px no diálogo; 16px só na folha de login. Réguas são a forma dominante: 1px para separar itens, 1px forte para abrir blocos (tabela, resumo, cabeçalho), 2px grafite para abrir seções do painel lateral e 2px azul-caneta para abrir a seção que pede ação do solicitante (avaliar). O carimbo é a única forma com moldura dupla (borda + contorno deslocado) e a única que gira.

## Components

### Buttons
Diretos e sem ornamento; texto em caixa normal, peso 600.
- **Shape:** cantos discretos (6px), altura mínima 38px, 16px de recuo lateral; tamanho large no envio do formulário.
- **Primary:** preenchido em azul-caneta, texto branco, sem sombra. Usado para a ação que avança (registrar, mudar status, enviar avaliação).
- **Hover / Focus:** hover escurece para azul-caneta fundo; foco visível em contorno de 2px azul-caneta com 2px de afastamento.
- **Outlined:** borda régua forte que escurece para grafite suave no hover (ex.: "Comentar").
- **Text:** azul-caneta sem fundo para ações secundárias (Voltar, Cancelar, Limpar filtros). Cancelar ocorrência usa texto vermelho; no diálogo, a confirmação de cancelamento é o botão preenchido em vermelho.

### Status Stamp (signature)
O carimbo é o componente que define o sistema.
- **Forma:** caixa alta Archivo 700 com 0.06em, borda de 2px na cor da tinta mais um contorno de 1px afastado 2px (moldura dupla), cantos de 5px, `mix-blend-mode: multiply` para parecer tinta sobre papel.
- **Tamanhos:** pequeno (11.5px, borda 1.25px, 4px de canto) na fila e na lista; médio (12.5px) no login e no andamento; grande (15px) no cabeçalho do detalhe quando a ocorrência está Resolvida ou Cancelada.
- **Inclinação:** na fila, uma de quatro inclinações (-1.5°, 1°, -0.5°, 1.5°) derivada do id, para que o mesmo item sempre caia igual; no andamento, -2.5°, 1.5°, -1°, 2°; no cabeçalho, -4°.
- **Data:** linha inferior opcional a 10–11px, 600, 0.04em, opacidade 0.85.
- **Pressão:** ao confirmar uma mudança, o novo carimbo desce em 220ms (`cubic-bezier(0.16, 1, 0.3, 1)`), de 1.35× desfocado a 0.96× e assenta em 1×. Desativado por `prefers-reduced-motion`.
- **Pendente:** etapa ainda não alcançada é um contorno tracejado de 1.5px em régua forte, sem caixa alta e sem rotação, ao lado de "Aguardando".

### Priority Mark
Quatro barras de 3px crescendo em altura (5–12px), preenchidas em grafite até o nível; Urgente pinta barras e rótulo em vermelho. Rótulo a 13.5px, peso 600 em Alta e Urgente.

### Protocol Serial
`#` mais os 8 primeiros caracteres do id em caixa alta, vermelho de numeração, 600. É a primeira coluna da fila e o elemento superior direito do detalhe.

### Queue Summary
Faixa de cinco indicadores entre uma régua forte em cima e uma régua fina embaixo, separados por réguas verticais no desktop. Rótulo em body-sm grafite suave, número em figure, nota curta embaixo; indicador em alerta pinta número e nota em vermelho. Sem caixas, sem ícones.

### Inputs / Fields
- **Contornado (padrão):** fundo folha, borda régua forte que escurece para grafite suave no hover, cantos de 6px, rótulo flutuante do MUI. Usado em filtros, login, diálogos e comentários.
- **Pautado (formulário de registro):** variante standard sem caixa, rótulo fixo acima em 15px/600 grafite, texto a 16px sobre uma linha de base em régua; o rótulo fica azul-caneta no foco.
- **Focus:** borda/linha em azul-caneta.
- **Error:** rótulo, linha e texto de ajuda em vermelho, com mensagem em pt-BR.

### Lists and Tables
- **Tabela da fila:** sem borda externa e com fundo transparente; cabeçalho em papel frio, títulos de coluna 13px/600 grafite suave, régua forte abaixo do cabeçalho e régua fina entre linhas; hover de linha em folha branca; foco de célula só com teclado (contorno de 2px azul-caneta).
- **Lista de linhas:** mesma lógica: régua forte no topo, divisórias finas, hover em folha.
- **Fatos e comentários:** pares rótulo/valor e comentários separados por réguas finas; autor gestor em azul-caneta.

### Status Line (Andamento)
Lista ordenada em grade `176px 1fr`: carimbo datado à esquerda, quem mudou (papel entre parênteses), quando e a nota opcional em itálico azul-caneta entre aspas à direita. Réguas finas entre etapas. Cancelada substitui as etapas restantes.

### Navigation
- **Trilho:** grafite escuro, 232px, logo invertido no topo, itens 14px com ícone contornado de 20px, opacidade 0.78 em repouso.
- **Ativo / Hover:** fundo branco a 10% (14% no hover), peso 600, opacidade 1; foco com contorno branco de 2px.
- **Rodapé:** nome, papel e e-mail do usuário acima de "Sair", separados por uma régua branca a 12%.
- **Celular:** barra superior escura de 56px e gaveta temporária com o mesmo conteúdo.

## Do's and Don'ts

### Do:
- **Do** mostrar status sempre com o carimbo de moldura dupla na tinta do status, inclinado conforme as regras acima.
- **Do** separar blocos com réguas (1px régua, 1px régua forte para abrir, 2px grafite para seções do painel) e espaço da grade de 8px.
- **Do** usar Archivo com números tabulares em tudo que é contado, datado ou numerado.
- **Do** escrever protocolo e alertas de atenção em vermelho de numeração, como texto.
- **Do** manter o chão em papel frio e reservar a folha branca para campos, hover de linha e superfícies que flutuam.
- **Do** animar só o carimbo novo (220ms) e respeitar `prefers-reduced-motion`.

### Don't:
- **Don't** representar status com chips preenchidos, pílulas coloridas ou fundos tingidos.
- **Don't** envolver seções da aplicação em cartões com borda ou sombra; a única folha com sombra é a do login.
- **Don't** usar fonte condensada ou uma segunda família para títulos.
- **Don't** usar uma tinta de carimbo para algo que não seja o status que ela nomeia.
- **Don't** pôr caixa alta espaçada em rótulos, títulos ou botões; ela é do carimbo.
- **Don't** usar grafite apagado em texto que precise ser lido; ele não atinge AA.
