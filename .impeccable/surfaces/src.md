---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# Surface: aplicação Resolve Aí (todas as telas autenticadas e o login)

Mode: Operate. Desktop primeiro (os dois perfis usam no computador), responsivo até celular.

Audience e tarefa: solicitante registra e acompanha ocorrências; gestor faz triagem (prioridade, responsável), conduz o status e registra a solução. Os três pilares têm o mesmo peso na apresentação: rapidez para registrar, controle do gestor, transparência do status.

Constraints: nome "Resolve Aí" obrigatório; a linha do tempo do status é mantida e vira o lugar do gesto marcante; componentes MUI padrão (tabela, selects, botões, diálogo); pt-BR.

Rejeitado pelo usuário no visual anterior: títulos em fonte condensada, composição e cores de template, excesso de caixas, bordas e cartões.

## Direction contract

THESIS: A ocorrência é um formulário de vistoria que ganha carimbos. Recusa o helpdesk de cartões com borda e chips coloridos: a página é papel limpo com hierarquia por tipo e espaço, e o status é marca de carimbo.

OWN-WORLD: Fundo papel branco frio; texto grafite; ações e links em azul-caneta; protocolo em vermelho de numeração de bloco; status em tintas de carimbo (violeta, azul, verde, vermelho, âmbar). Uma única família, Archivo, com números tabulares. Separação por espaço e réguas finas, quase sem caixas. Trilho lateral em grafite.

STORY: O solicitante registra em um formulário direto e vê cada etapa carimbada com data e responsável. O gestor abre a fila, enxerga o que está sem responsável ou parado, prioriza e carimba o próximo passo.

FIRST VIEWPORT: Gestor: trilho lateral à esquerda; topo com título e ação "Registrar ocorrência"; faixa de indicadores em uma linha (Em aberto, Sem responsável, Paradas há +7 dias, Tempo médio, Satisfação) separados por réguas; abaixo, filtros e a fila em tabela densa com protocolo vermelho, título, carimbo de status, prioridade, responsável e data. Gráficos em aba Relatórios.

FORM: Prancheta de vistoria, candidata 7 de 7 na lista ordenada. seed:f022a22bc5457eaf. Sinal marcante: carimbo de status (selo com moldura dupla, levemente rotacionado, com data) que "desce" em ~200 ms ao confirmar uma mudança; ocorrência resolvida recebe o carimbo no cabeçalho.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
