import { screen, waitFor, within } from '@testing-library/react';
import { db, users } from './mocks/data';
import { ANA, GESTOR, JOAO, renderApp } from './render';

const findOccurrence = (title: string) => db.occurrences.find((o) => o.title === title)!;
const ELEVADOR = 'Elevador social parando entre andares';

describe('navegação', () => {
  it('clicar em qualquer parte da linha abre a ocorrência', async () => {
    const { user } = renderApp('/ocorrencias', JOAO);
    await user.click(await screen.findByText(/Bloco B, hall de entrada\. Aberta/));
    expect(
      await screen.findByRole('heading', { name: 'Lâmpada queimada no hall do bloco B' }),
    ).toBeInTheDocument();
  });

  it('o logo leva para a fila', async () => {
    const id = findOccurrence(ELEVADOR).id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);
    await screen.findByRole('heading', { name: ELEVADOR });
    await user.click(screen.getAllByRole('link', { name: /ir para a fila de ocorrências/ })[0]);
    expect(await screen.findByRole('heading', { name: 'Fila de ocorrências' })).toBeInTheDocument();
  });
});

describe('tema', () => {
  it('vem em "Sistema" e guarda a escolha', async () => {
    const { user } = renderApp('/ocorrencias', JOAO);
    await user.click(await screen.findByRole('button', { name: 'Menu da conta' }));
    const system = await screen.findByRole('button', { name: 'Tema sistema' });
    expect(system).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Tema escuro' }));
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(localStorage.getItem('resolveai.theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Tema sistema' }));
    expect(localStorage.getItem('resolveai.theme')).toBeNull();
  });
});

describe('aguardando resposta do solicitante', () => {
  it('gestor vê a marca na fila e filtra só as pendentes', async () => {
    const { user } = renderApp('/ocorrencias', GESTOR);
    expect(
      await screen.findByText('Aguardando solicitante', { selector: 'span' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aguardando solicitante' }));
    await waitFor(() =>
      expect(screen.queryByText('Portão da garagem não fecha sozinho')).not.toBeInTheDocument(),
    );
    expect(screen.getByText(ELEVADOR)).toBeInTheDocument();
  });

  it('solicitante vê o aviso, responde e o aviso some', async () => {
    const id = findOccurrence(ELEVADOR).id;
    const { user } = renderApp(`/ocorrencias/${id}`, ANA);
    expect(
      await screen.findByText('A equipe precisa de uma resposta sua para continuar'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Responder' }));
    const field = screen.getByLabelText('Escreva sua resposta para a equipe');
    expect(field).toHaveFocus();
    await user.type(field, 'Sim, com uma pessoa dentro, por volta das 19h.');
    await user.click(screen.getByRole('button', { name: 'Enviar resposta' }));
    await waitFor(() =>
      expect(
        screen.queryByText('A equipe precisa de uma resposta sua para continuar'),
      ).not.toBeInTheDocument(),
    );
    expect(findOccurrence(ELEVADOR).awaitingRequester).toBe(false);
  });

  it('gestor pergunta pelo comentário e a ocorrência passa a aguardar', async () => {
    const occ = findOccurrence('Portão da garagem não fecha sozinho');
    const { user } = renderApp(`/ocorrencias/${occ.id}`, GESTOR);
    await user.type(await screen.findByLabelText('Escreva um comentário'), 'O portão faz barulho?');
    await user.click(screen.getByLabelText('Pedir resposta ao solicitante'));
    await user.click(screen.getByRole('button', { name: 'Enviar pergunta' }));
    expect(await screen.findByText('Aguardando resposta do solicitante')).toBeInTheDocument();
    expect(occ.awaitingRequester).toBe(true);
    expect(
      screen.getByRole('checkbox', { name: 'Depende de resposta do solicitante' }),
    ).toBeChecked();
  });

  it('gestor tira a marcação quando não precisa mais', async () => {
    const id = findOccurrence(ELEVADOR).id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);
    await user.click(await screen.findByRole('button', { name: 'Não preciso mais da resposta' }));
    await waitFor(() =>
      expect(screen.queryByText('Aguardando resposta do solicitante')).not.toBeInTheDocument(),
    );
    expect(findOccurrence(ELEVADOR).awaitingRequester).toBe(false);
  });
});

describe('relatórios levam para a fila filtrada', () => {
  it('cada número do resumo é um link para a fila', async () => {
    renderApp('/relatorios', GESTOR);
    const link = await screen.findByRole('link', { name: /Sem responsável: \d+\. Ver na fila/ });
    expect(link.getAttribute('href')).toContain('unassigned=true');
    expect(
      screen.getByRole('link', { name: /Aguardando solicitante: 1\. Ver na fila/ }),
    ).toHaveAttribute('href', '/ocorrencias?awaiting=true');
  });

  it('item do gráfico abre a fila com o filtro aplicado', async () => {
    const { user } = renderApp('/relatorios', GESTOR);
    const byStatus = await screen.findByRole('list', { name: 'Abrir na fila: por status' });
    await user.click(within(byStatus).getByRole('link', { name: 'Resolvida' }));
    expect(await screen.findByRole('heading', { name: 'Fila de ocorrências' })).toBeInTheDocument();
    expect(await screen.findByText('Lixeira do playground quebrada')).toBeInTheDocument();
    expect(screen.queryByText(ELEVADOR)).not.toBeInTheDocument();
  });

  it('filtro com vários status vira etiqueta removível', async () => {
    const { user } = renderApp('/ocorrencias?status=ABERTA,EM_ANALISE', GESTOR);
    const chip = await screen.findByText('Status: Aberta, Em análise');
    expect(await screen.findByText('Portão da garagem não fecha sozinho')).toBeInTheDocument();
    expect(screen.queryByText(ELEVADOR)).not.toBeInTheDocument();
    await user.click(
      within(chip.closest('.MuiChip-root') as HTMLElement).getByTestId('CancelIcon'),
    );
    expect(await screen.findByText(ELEVADOR)).toBeInTheDocument();
  });
});

describe('cadastro de pessoas', () => {
  it('solicitante não acessa', async () => {
    renderApp('/pessoas', JOAO);
    expect(await screen.findByRole('heading', { name: 'Minhas ocorrências' })).toBeInTheDocument();
  });

  it('gestor lista, busca e filtra', async () => {
    const { user } = renderApp('/pessoas', GESTOR);
    expect(await screen.findByText('Roberto Lima')).toBeInTheDocument();
    expect(screen.getByText('(você)')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Buscar pessoas'), 'ana');
    await waitFor(() => expect(screen.queryByText('Roberto Lima')).not.toBeInTheDocument());
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
  });

  it('cadastra um gestor que já consegue entrar', async () => {
    const { user } = renderApp('/pessoas', GESTOR);
    await user.click(await screen.findByRole('button', { name: 'Cadastrar pessoa' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cadastrar' }));
    expect(await within(dialog).findByText('Informe o nome')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Nome'), 'Bia Rocha');
    await user.type(within(dialog).getByLabelText('E-mail'), 'bia@resolveai.com');
    await user.click(within(dialog).getByLabelText('Gestor'));
    await user.type(within(dialog).getByLabelText('Senha provisória'), 'Provisoria@1');
    await user.click(within(dialog).getByRole('button', { name: 'Cadastrar' }));

    expect(
      await screen.findByText(/Bia Rocha cadastrado. Envie o e-mail e a senha provisória/),
    ).toBeInTheDocument();
    expect(users.find((u) => u.email === 'bia@resolveai.com')).toMatchObject({
      role: 'GESTOR',
      active: true,
      mustChangePassword: true,
    });
  });

  it('e-mail repetido mostra o erro da API', async () => {
    const { user } = renderApp('/pessoas', GESTOR);
    await user.click(await screen.findByRole('button', { name: 'Cadastrar pessoa' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Nome'), 'Outro João');
    await user.type(within(dialog).getByLabelText('E-mail'), JOAO);
    await user.type(within(dialog).getByLabelText('Senha provisória'), 'Provisoria@1');
    await user.click(within(dialog).getByRole('button', { name: 'Cadastrar' }));
    expect(await within(dialog).findByText(/Este e-mail já está cadastrado/)).toBeInTheDocument();
  });

  it('edita sem trocar a senha e não muda o próprio perfil', async () => {
    const { user } = renderApp('/pessoas', GESTOR);
    await user.click(await screen.findByRole('button', { name: 'Editar João Silva' }));
    let dialog = await screen.findByRole('dialog');
    const name = within(dialog).getByLabelText('Nome');
    await user.clear(name);
    await user.type(name, 'João Pereira');
    await user.click(within(dialog).getByRole('button', { name: 'Salvar alterações' }));
    expect(await screen.findByText('João Pereira')).toBeInTheDocument();
    expect(users.find((u) => u.id === 'u-joao')!.password).toBe('123456');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Editar Carla Mendes' }));
    dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByLabelText('Solicitante')).toBeDisabled();
  });

  it('desativa e reativa com confirmação; o desativado não entra', async () => {
    const { user } = renderApp('/pessoas', GESTOR);
    expect(
      screen.queryByRole('button', { name: 'Desativar Carla Mendes' }),
    ).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Desativar Roberto Lima' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/ficam sem responsável/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Desativar' }));
    expect(await screen.findByText(/Roberto Lima foi desativado/)).toBeInTheDocument();
    expect(users.find((u) => u.id === 'u-gestor2')!.active).toBe(false);
    expect(
      await screen.findByRole('button', { name: 'Reativar Roberto Lima' }),
    ).toBeInTheDocument();
  });

  it('login de pessoa desativada mostra o motivo', async () => {
    users.find((u) => u.id === 'u-ana')!.active = false;
    const { user } = renderApp('/entrar');
    await user.type(await screen.findByLabelText(/E-mail/), ANA);
    await user.type(screen.getByLabelText(/Senha/), '123456');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText(/Este acesso foi desativado/)).toBeInTheDocument();
  });
});

describe('senha provisória', () => {
  it('pessoa cadastrada por gestor troca a senha antes de usar o sistema', async () => {
    users.push({
      id: 'u-bia',
      name: 'Bia Rocha',
      email: 'bia@resolveai.com',
      role: 'SOLICITANTE',
      password: 'Provisoria@1',
      active: true,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    });
    const { user } = renderApp('/entrar');
    await user.type(await screen.findByLabelText(/E-mail/), 'bia@resolveai.com');
    await user.type(screen.getByLabelText(/Senha/), 'Provisoria@1');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Crie sua senha' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Senha provisória'), 'Provisoria@1');
    await user.type(screen.getByLabelText('Nova senha'), 'Provisoria@1');
    await user.type(screen.getByLabelText('Confirme a nova senha'), 'Provisoria@1');
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }));
    expect(await screen.findByText('Escolha uma senha diferente da atual')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Nova senha'));
    await user.type(screen.getByLabelText('Nova senha'), 'Minha@Senha9');
    await user.clear(screen.getByLabelText('Confirme a nova senha'));
    await user.type(screen.getByLabelText('Confirme a nova senha'), 'Minha@Senha9');
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }));

    expect(await screen.findByRole('heading', { name: 'Minhas ocorrências' })).toBeInTheDocument();
    expect(users.find((u) => u.id === 'u-bia')).toMatchObject({
      password: 'Minha@Senha9',
      mustChangePassword: false,
    });
  });

  it('com senha provisória, qualquer rota leva para a troca', async () => {
    users.find((u) => u.id === 'u-joao')!.mustChangePassword = true;
    renderApp('/relatorios', JOAO);
    expect(await screen.findByRole('heading', { name: 'Crie sua senha' })).toBeInTheDocument();
  });
});

describe('detalhe da ocorrência', () => {
  it('mostra o resumo atual e confirma a troca de prioridade', async () => {
    const id = findOccurrence('Lâmpada queimada no hall do bloco B').id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);
    const summary = await screen.findByRole('region', { name: 'Resumo da ocorrência' });
    expect(within(summary).getByText('Média')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Prioridade' }));
    await user.click(await screen.findByRole('option', { name: 'Alta' }));
    expect(await screen.findByText('Prioridade alterada para Alta.')).toBeInTheDocument();
    await waitFor(() => expect(within(summary).getByText('Alta')).toBeInTheDocument());
  });

  it('foto amplia na própria tela', async () => {
    const occ = findOccurrence('Lâmpada queimada no hall do bloco B');
    occ.image = new Blob(['png'], { type: 'image/png' });
    const { user } = renderApp(`/ocorrencias/${occ.id}`, JOAO);
    expect(
      await screen.findByRole('heading', { name: 'Sua foto do problema' }),
    ).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Ampliar foto' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('img')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fechar foto' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('histórico de alterações', () => {
  it('mostra mudanças de prioridade, responsável e pedido de resposta', async () => {
    const id = findOccurrence('Lâmpada queimada no hall do bloco B').id;
    const { user } = renderApp(`/ocorrencias/${id}`, GESTOR);
    const log = await screen.findByRole('region', { name: 'Histórico de alterações' });
    expect(await within(log).findByText('João Silva registrou a ocorrência')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Prioridade' }));
    await user.click(await screen.findByRole('option', { name: 'Urgente' }));
    expect(
      await within(log).findByText('Carla Mendes mudou a prioridade de Média para Urgente'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Responsável' }));
    await user.click(await screen.findByRole('option', { name: 'Roberto Lima' }));
    expect(
      await within(log).findByText('Carla Mendes definiu Roberto Lima como responsável'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Depende de resposta do solicitante' }));
    expect(
      await within(log).findByText('Carla Mendes pediu uma resposta ao solicitante'),
    ).toBeInTheDocument();
  });
});
