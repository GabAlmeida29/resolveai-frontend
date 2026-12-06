import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { api } from '../api/endpoints';
import { http, HttpResponse } from 'msw';
import { server } from './mocks/server';
import { API } from './mocks/handlers';
import { db } from './mocks/data';
import { ANA, GESTOR, JOAO, renderApp } from './render';

const findOccurrence = (title: string) => db.occurrences.find((o) => o.title === title)!;

describe('autenticação e rotas', () => {
  it('sem sessão, qualquer rota protegida leva para o login', async () => {
    renderApp('/ocorrencias');
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('gestor entra e cai na fila com o resumo', async () => {
    const { user } = renderApp('/entrar');
    await user.type(await screen.findByLabelText(/E-mail/), GESTOR);
    await user.type(screen.getByLabelText(/Senha/), '123456');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Fila de ocorrências' })).toBeInTheDocument();
    expect(await screen.findByRole('region', { name: 'Resumo da fila' })).toBeInTheDocument();
    expect(localStorage.getItem('resolveai.token')).toBe('token-u-gestor');
  });

  it('solicitante entra e cai em minhas ocorrências', async () => {
    const { user } = renderApp('/entrar');
    await user.type(await screen.findByLabelText(/E-mail/), JOAO);
    await user.type(screen.getByLabelText(/Senha/), '123456');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Minhas ocorrências' })).toBeInTheDocument();
  });

  it('senha errada mostra erro e não guarda sessão', async () => {
    const { user } = renderApp('/entrar');
    await user.type(await screen.findByLabelText(/E-mail/), GESTOR);
    await user.type(screen.getByLabelText(/Senha/), 'errada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('E-mail ou senha inválidos')).toBeInTheDocument();
    expect(localStorage.getItem('resolveai.token')).toBeNull();
  });

  it('valida campos antes de enviar', async () => {
    const { user } = renderApp('/entrar');
    await user.click(await screen.findByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Informe seu e-mail')).toBeInTheDocument();
    expect(screen.getByText('Informe sua senha')).toBeInTheDocument();
  });

  it('cadastro cria conta de solicitante e abre o registro de ocorrência', async () => {
    const { user } = renderApp('/cadastro');
    await user.type(await screen.findByLabelText('Nome'), 'Maria Teste');
    await user.type(screen.getByLabelText(/E-mail/), 'maria@teste.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Senha@123');
    await user.type(screen.getByLabelText(/Confirme a senha/), 'Senha@123');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(
      await screen.findByRole('heading', { name: 'Registrar ocorrência' }),
    ).toBeInTheDocument();
  });

  it('cadastro mostra quais requisitos da senha faltam', async () => {
    const { user } = renderApp('/cadastro');
    const rules = await screen.findByRole('list', { name: 'Requisitos da senha' });
    await user.type(screen.getByLabelText(/^Senha/), 'senha1');
    expect(within(rules).getByLabelText('Um número: atendido')).toBeInTheDocument();
    expect(within(rules).getByLabelText('Uma letra maiúscula: pendente')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(
      await screen.findByText('A senha ainda não atende a todos os requisitos'),
    ).toBeInTheDocument();
  });

  it('cadastro avisa senhas diferentes e e-mail já usado', async () => {
    const { user } = renderApp('/cadastro');
    await user.type(await screen.findByLabelText('Nome'), 'João');
    await user.type(screen.getByLabelText(/E-mail/), JOAO);
    await user.type(screen.getByLabelText(/^Senha/), 'Senha@123');
    await user.type(screen.getByLabelText(/Confirme a senha/), 'Senha@124');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('As senhas não conferem')).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Confirme a senha/));
    await user.type(screen.getByLabelText(/Confirme a senha/), 'Senha@123');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText(/já está cadastrado/)).toBeInTheDocument();
  });

  it('solicitante não acessa os relatórios', async () => {
    renderApp('/relatorios', JOAO);
    expect(await screen.findByRole('heading', { name: 'Minhas ocorrências' })).toBeInTheDocument();
  });

  it('token expirado durante o uso volta para o login', async () => {
    server.use(
      http.get(`${API}/occurrences`, () =>
        HttpResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 }),
      ),
    );
    renderApp('/ocorrencias', JOAO);
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(localStorage.getItem('resolveai.token')).toBeNull();
  });

  it('rota desconhecida mostra página não encontrada', async () => {
    renderApp('/qualquer-coisa', JOAO);
    expect(await screen.findByText('Página não encontrada')).toBeInTheDocument();
  });

  it('sair encerra a sessão', async () => {
    const { user } = renderApp('/ocorrencias', JOAO);
    await user.click(await screen.findByRole('button', { name: 'Menu da conta' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Sair' }));
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });
});

describe('solicitante', () => {
  it('lista só as próprias ocorrências', async () => {
    renderApp('/ocorrencias', JOAO);
    expect(await screen.findByText('Portão da garagem não fecha sozinho')).toBeInTheDocument();
    expect(screen.getByText('Lâmpada queimada no hall do bloco B')).toBeInTheDocument();
    expect(screen.queryByText('Elevador social parando entre andares')).not.toBeInTheDocument();
  });

  it('filtra por status pela URL', async () => {
    renderApp('/ocorrencias?status=RESOLVIDA', JOAO);
    expect(await screen.findByText('Lixeira do playground quebrada')).toBeInTheDocument();
    expect(screen.queryByText('Portão da garagem não fecha sozinho')).not.toBeInTheDocument();
  });

  it('busca sem resultado mostra estado vazio com ação', async () => {
    const { user } = renderApp('/ocorrencias?q=inexistente', JOAO);
    expect(await screen.findByText('Nenhuma ocorrência com esses filtros')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0]);
    expect(await screen.findByText('Portão da garagem não fecha sozinho')).toBeInTheDocument();
  });

  async function fillOccurrence(user: ReturnType<typeof renderApp>['user']) {
    await user.click(await screen.findByRole('radio', { name: /Vazamento/ }));
    await user.type(screen.getByLabelText('Título'), 'Vazamento no teto da garagem');
    await user.type(screen.getByLabelText('Descrição'), 'Infiltração pingando sobre a vaga 32.');
    await user.type(screen.getByLabelText('Área ou bloco'), 'Garagem');
    await user.type(screen.getByLabelText(/Ponto de referência/), 'vaga 32');
  }

  it('registra ocorrência e abre o detalhe', async () => {
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    await fillOccurrence(user);
    await user.click(screen.getByRole('button', { name: 'Registrar ocorrência' }));

    expect(await screen.findByText(/Ocorrência registrada/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Vazamento no teto da garagem' }),
    ).toBeInTheDocument();
    expect(findOccurrence('Vazamento no teto da garagem')).toMatchObject({
      status: 'ABERTA',
      requesterId: 'u-joao',
      locationText: 'Garagem, vaga 32',
      priority: 'MEDIA',
    });
    expect(screen.getByText(/^RA-\d{4}-\d{6}$/)).toBeInTheDocument();
  });

  it('solicitante escolhe a urgência com texto de apoio', async () => {
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    await fillOccurrence(user);
    await user.click(screen.getByRole('radio', { name: /^Urgente: Risco à segurança/ }));
    expect(screen.getByText(/avise também a portaria/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Registrar ocorrência' }));
    expect(await screen.findByText(/Ocorrência registrada/)).toBeInTheDocument();
    expect(findOccurrence('Vazamento no teto da garagem').priority).toBe('URGENTE');
  });

  it('sugestão de título e local já usado preenchem o formulário', async () => {
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    await user.click(await screen.findByRole('radio', { name: /Iluminação/ }));
    await user.click(screen.getByRole('button', { name: 'Lâmpada queimada' }));
    expect(screen.getByLabelText('Título')).toHaveValue('Lâmpada queimada');
    await user.click(await screen.findByRole('button', { name: 'Bloco B, hall de entrada' }));
    expect(screen.getByLabelText('Área ou bloco')).toHaveValue('Bloco B');
    expect(screen.getByLabelText(/Ponto de referência/)).toHaveValue('hall de entrada');
  });

  it('envia a foto escolhida junto com a ocorrência', async () => {
    const spy = vi
      .spyOn(api, 'createOccurrence')
      .mockRejectedValue(new Error('interrompido no teste'));
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    await fillOccurrence(user);
    const photo = new File(['png'], 'foto.png', { type: 'image/png' });
    await user.upload(screen.getByTestId('image-input'), photo);
    expect(screen.getByAltText('Pré-visualização da imagem anexada')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Registrar ocorrência' }));
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    expect(spy.mock.calls[0][0]).toMatchObject({
      title: 'Vazamento no teto da garagem',
      image: photo,
    });
    expect(await screen.findByText(/Algo deu errado/)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('remove a foto escolhida', async () => {
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    await user.upload(
      await screen.findByTestId('image-input'),
      new File(['png'], 'foto.png', { type: 'image/png' }),
    );
    await user.click(screen.getByRole('button', { name: 'Remover imagem' }));
    expect(screen.queryByAltText('Pré-visualização da imagem anexada')).not.toBeInTheDocument();
  });

  it('formulário valida campos obrigatórios e arquivo inválido', async () => {
    const { user } = renderApp('/ocorrencias/nova', JOAO);
    fireEvent.change(await screen.findByTestId('image-input'), {
      target: { files: [new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' })] },
    });
    expect(screen.getByText(/Formato não aceito/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Registrar ocorrência' }));
    expect(await screen.findByText('Use pelo menos 5 caracteres')).toBeInTheDocument();
    expect(screen.getByText('Escolha o tipo de problema')).toBeInTheDocument();
    expect(screen.getByText('Informe a área ou o bloco')).toBeInTheDocument();
  });

  it('cancela a própria ocorrência aberta exigindo motivo', async () => {
    const id = findOccurrence('Lâmpada queimada no hall do bloco B').id;
    const { user } = renderApp(`/ocorrencias/${id}`, JOAO);
    await user.click(await screen.findByRole('button', { name: 'Cancelar ocorrência' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Confirmar/ }));
    expect(within(dialog).getByText('Informe o motivo do cancelamento')).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText(/Motivo/), 'Abri por engano');
    await user.click(within(dialog).getByRole('button', { name: /Confirmar/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect((await screen.findAllByText(/Abri por engano/)).length).toBeGreaterThan(0);
    expect(findOccurrence('Lâmpada queimada no hall do bloco B').status).toBe('CANCELADA');
    expect(screen.getByText(/não recebem novos comentários/)).toBeInTheDocument();
  });

  it('não vê ações de status quando a ocorrência já está em análise', async () => {
    const id = findOccurrence('Portão da garagem não fecha sozinho').id;
    renderApp(`/ocorrencias/${id}`, JOAO);
    expect(
      await screen.findByRole('heading', { name: 'Portão da garagem não fecha sozinho' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar ocorrência' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Prioridade')).not.toBeInTheDocument();
  });

  it('avaliação pendente bloqueia o sistema até ser enviada', async () => {
    findOccurrence('Lixeira do playground quebrada').rating = null;
    const { user } = renderApp('/ocorrencias', JOAO);
    const dialog = await screen.findByRole('dialog', {
      name: 'Avalie o atendimento para continuar',
    });
    expect(within(dialog).getByText('Lixeira do playground quebrada')).toBeInTheDocument();
    expect(await within(dialog).findByText(/Solução: Lixeira substituída/)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const send = within(dialog).getByRole('button', { name: 'Enviar avaliação' });
    expect(send).toBeDisabled();
    fireEvent.click(within(dialog).getByLabelText('4 Stars'));
    await user.type(within(dialog).getByLabelText(/Comentário \(opcional\)/), 'Rápido');
    await user.click(send);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(findOccurrence('Lixeira do playground quebrada').rating).toMatchObject({
      score: 4,
      comment: 'Rápido',
    });
  });

  it('comenta na ocorrência', async () => {
    const id = findOccurrence('Portão da garagem não fecha sozinho').id;
    const { user } = renderApp(`/ocorrencias/${id}`, JOAO);
    await user.type(
      await screen.findByLabelText('Escreva um comentário'),
      'Ainda está aberto hoje.',
    );
    await user.click(screen.getByRole('button', { name: 'Comentar' }));
    expect(await screen.findByText('Ainda está aberto hoje.')).toBeInTheDocument();
    expect(screen.getByLabelText('Escreva um comentário')).toHaveValue('');
  });

  it('ocorrência de outra pessoa aparece como não encontrada', async () => {
    const id = findOccurrence('Elevador social parando entre andares').id;
    renderApp(`/ocorrencias/${id}`, JOAO);
    expect(await screen.findByText('Ocorrência não encontrada')).toBeInTheDocument();
  });
});

describe('gestor', () => {
  it('vê todas as ocorrências da fila, com responsável', async () => {
    renderApp('/ocorrencias', GESTOR);
    expect(await screen.findByText('Elevador social parando entre andares')).toBeInTheDocument();
    expect(screen.getAllByText('Sem responsável').length).toBeGreaterThan(0);
    expect(screen.getByText('Portão da garagem não fecha sozinho')).toBeInTheDocument();
  });

  it('leva a ocorrência pelo fluxo completo até resolvida', { timeout: 45000 }, async () => {
    const id = findOccurrence('Lâmpada queimada no hall do bloco B').id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);

    await user.click(await screen.findByRole('button', { name: 'Iniciar análise' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Confirmar/ }),
    );
    expect(await screen.findByRole('button', { name: 'Iniciar atendimento' })).toBeInTheDocument();
    expect(findOccurrence('Lâmpada queimada no hall do bloco B').assigneeId).toBe('u-gestor');

    await user.click(screen.getByRole('button', { name: 'Iniciar atendimento' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Confirmar/ }),
    );
    await user.click(await screen.findByRole('button', { name: 'Marcar como resolvida' }));

    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Confirmar/ }));
    expect(within(dialog).getByText('Descreva o que foi feito para resolver')).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Solução aplicada'), 'Lâmpada LED trocada');
    await user.click(within(dialog).getByRole('button', { name: /Confirmar/ }));

    expect(await screen.findByText('Lâmpada LED trocada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cancelar ocorrência/ })).not.toBeInTheDocument();
    expect(
      findOccurrence('Lâmpada queimada no hall do bloco B').history.map((h) => h.toStatus),
    ).toEqual(['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO', 'RESOLVIDA']);
  });

  it('altera prioridade e responsável', async () => {
    const occ = findOccurrence('Lâmpada queimada no hall do bloco B');
    const { user } = renderApp(`/ocorrencias/${occ.id}`, GESTOR);
    await user.click(await screen.findByLabelText('Prioridade'));
    await user.click(await screen.findByRole('option', { name: 'Urgente' }));
    await waitFor(() => expect(occ.priority).toBe('URGENTE'));
    await user.click(screen.getByLabelText('Responsável'));
    await user.click(await screen.findByRole('option', { name: 'Roberto Lima' }));
    await waitFor(() => expect(occ.assigneeId).toBe('u-gestor2'));
  });

  it('conflito de concorrência mostra aviso e recarrega', async () => {
    server.use(
      http.patch(`${API}/occurrences/:id/status`, () =>
        HttpResponse.json(
          { error: { code: 'CONFLICT', message: 'x', details: null } },
          { status: 409 },
        ),
      ),
    );
    const id = findOccurrence('Lâmpada queimada no hall do bloco B').id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);
    await user.click(await screen.findByRole('button', { name: 'Iniciar análise' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Confirmar/ }),
    );
    expect(await screen.findByText(/Outra pessoa alterou/)).toBeInTheDocument();
  });

  it('relatórios mostram indicadores e gráficos', async () => {
    renderApp('/relatorios', GESTOR);
    expect(await screen.findByRole('heading', { name: 'Relatórios' })).toBeInTheDocument();
    expect(await screen.findByText('de 5 registradas')).toBeInTheDocument();
    expect(screen.getByText('precisam de alguém')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Por status' })).toBeInTheDocument();
  });

  it('endereço antigo do painel leva para a fila', async () => {
    renderApp('/painel', GESTOR);
    expect(await screen.findByRole('heading', { name: 'Fila de ocorrências' })).toBeInTheDocument();
  });

  it('erro de rede mostra mensagem e permite tentar de novo', async () => {
    server.use(http.get(`${API}/dashboard/summary`, () => HttpResponse.error()));
    renderApp('/relatorios', GESTOR);
    expect(await screen.findByText(/Não foi possível falar com o servidor/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });

  it('ana vê só as dela', async () => {
    renderApp('/ocorrencias', ANA);
    expect(await screen.findByText('Elevador social parando entre andares')).toBeInTheDocument();
    expect(screen.queryByText('Portão da garagem não fecha sozinho')).not.toBeInTheDocument();
  });
});
