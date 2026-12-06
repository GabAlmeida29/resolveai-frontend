import { expect, test, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const PASSWORD = process.env.E2E_PASSWORD ?? '123456';
const photo = fileURLToPath(new URL('./fixtures/foto.png', import.meta.url));
const title = `Vazamento no corredor E2E ${Date.now()}`;

async function login(page: Page, email: string) {
  if (!page.url().endsWith('/entrar')) await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Entrar' }).click();
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Menu da conta' }).click();
  await page.getByRole('menuitem', { name: 'Sair' }).click();
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
}

async function confirmStatus(page: Page, action: string, fields: Record<string, string> = {}) {
  await page.getByRole('button', { name: action }).click();
  const dialog = page.getByRole('dialog');
  for (const [label, value] of Object.entries(fields)) await dialog.getByLabel(label).fill(value);
  await dialog.getByRole('button', { name: /Confirmar/ }).click();
  await expect(dialog).toBeHidden();
}

test('solicitante registra, gestor resolve e solicitante avalia', async ({ page }) => {
  await test.step('solicitante registra ocorrência com foto', async () => {
    await login(page, 'joao@resolveai.com');
    await expect(page.getByRole('heading', { name: 'Minhas ocorrências' })).toBeVisible();
    await page.getByRole('link', { name: 'Registrar ocorrência' }).first().click();

    await page.getByRole('radio', { name: /Vazamento/ }).click();
    await page.getByLabel('Título').fill(title);
    await page.getByLabel('Descrição').fill('Água escorrendo pela parede do corredor do 2º andar.');
    await page.getByLabel('Área ou bloco').fill('Bloco A');
    await page.getByLabel(/Ponto de referência/).fill('2º andar');
    await page.getByRole('radio', { name: /^Alta:/ }).click();
    await page.getByTestId('image-input').setInputFiles(photo);
    await expect(page.getByAltText('Pré-visualização da imagem anexada')).toBeVisible();
    await page.getByRole('button', { name: 'Registrar ocorrência' }).click();

    await expect(page.getByText('Ocorrência registrada.', { exact: false })).toBeVisible();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByAltText(`Foto da ocorrência: ${title}`)).toBeVisible();
    await expect(page.getByLabel(/^Protocolo RA-\d{4}-\d{6}$/)).toBeVisible();
    await logout(page);
  });

  await test.step('gestor encontra, prioriza e resolve', async () => {
    await login(page, 'gestor@resolveai.com');
    await expect(page.getByRole('heading', { name: 'Fila de ocorrências' })).toBeVisible();
    await page.getByLabel('Buscar ocorrências').fill(title);
    await page.getByRole('link', { name: title }).click();

    await page.getByRole('combobox', { name: /Prioridade/ }).click();
    await page.getByRole('option', { name: 'Urgente' }).click();
    await expect(page.getByText('Prioridade alterada para Urgente.')).toBeVisible();
    await confirmStatus(page, 'Iniciar análise', {
      'Observação (opcional)': 'Verificando com a zeladoria',
    });
    await expect(page.getByText('Verificando com a zeladoria').first()).toBeVisible();
    const log = page.getByRole('region', { name: 'Histórico de alterações' });
    await expect(log.getByText(/mudou a prioridade de Alta para Urgente/)).toBeVisible();

    await page.getByLabel('Escreva um comentário').fill('A água vem do teto ou da parede?');
    await page.getByLabel('Pedir resposta ao solicitante').check();
    await page.getByRole('button', { name: 'Enviar pergunta' }).click();
    await expect(page.getByText('Aguardando resposta do solicitante')).toBeVisible();

    await page
      .getByRole('link', { name: /ir para a fila/ })
      .first()
      .click();
    await page.getByRole('link', { name: /Aguardando solicitante: \d+\. Ver na fila/ }).click();
    await expect(page.getByRole('link', { name: title })).toBeVisible();
    await logout(page);
  });

  await test.step('solicitante responde a pergunta', async () => {
    await login(page, 'joao@resolveai.com');
    await expect(page.getByText('Sua resposta é necessária')).toBeVisible();
    await page.getByRole('link', { name: new RegExp(title) }).click();
    await expect(
      page.getByText('A equipe precisa de uma resposta sua para continuar'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Responder' }).click();
    await page
      .getByLabel('Escreva sua resposta para a equipe')
      .fill('Da parede, perto do quadro de luz.');
    await page.getByRole('button', { name: 'Enviar resposta' }).click();
    await expect(
      page.getByText('A equipe precisa de uma resposta sua para continuar'),
    ).toBeHidden();
    await logout(page);
  });

  await test.step('gestor conclui o atendimento', async () => {
    await login(page, 'gestor@resolveai.com');
    await page.getByLabel('Buscar ocorrências').fill(title);
    await page.getByRole('link', { name: title }).click();
    await expect(page.getByText('Da parede, perto do quadro de luz.')).toBeVisible();
    await confirmStatus(page, 'Iniciar atendimento');
    await confirmStatus(page, 'Marcar como resolvida', {
      'Solução aplicada': 'Cano trocado pelo encanador',
    });

    await expect(page.getByText('Cano trocado pelo encanador')).toBeVisible();
    const timeline = page.getByRole('list', { name: 'Linha do tempo da ocorrência' });
    await expect(timeline.getByRole('listitem')).toHaveCount(4);
    await expect(timeline.locator('[aria-current="step"]')).toContainText('Resolvida');
    await logout(page);
  });

  await test.step('solicitante é obrigado a avaliar a resolução', async () => {
    await login(page, 'joao@resolveai.com');
    const dialog = page.getByRole('dialog', { name: 'Avalie o atendimento para continuar' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(title)).toBeVisible();
    await dialog.locator('label', { hasText: '5 Stars' }).click();
    await dialog.getByRole('button', { name: 'Enviar avaliação' }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole('link', { name: new RegExp(title) }).click();
    await expect(page.getByText('Avaliação do atendimento')).toBeVisible();
  });
});
