import { http, HttpResponse } from 'msw';
import type { OccurrenceStatus, Priority, User } from '../../api/types';
import {
  changeLog,
  categories,
  db,
  nextId,
  nextProtocol,
  toDetail,
  userRef,
  users,
  type StoredUser,
} from './data';

export const API = 'http://localhost:3333';

const fail = (status: number, code: string, message: string) =>
  HttpResponse.json({ error: { code, message, details: null } }, { status });

function tokenFor(user: User) {
  return `token-${user.id}`;
}

const OPEN = ['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO'];

const publicUser = ({ password: _p, ...user }: StoredUser) => user;

function viewer(request: Request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  const user = users.find((u) => tokenFor(u) === token && u.active);
  return user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null;
}

function session(user: StoredUser) {
  return {
    token: tokenFor(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

const pendingRatings = (userId: string) =>
  db.occurrences.filter((o) => o.requesterId === userId && o.status === 'RESOLVIDA' && !o.rating);

function accessible(request: Request, id: string) {
  const me = viewer(request);
  const occ = db.occurrences.find((o) => o.id === id);
  if (!me) return { error: fail(401, 'UNAUTHORIZED', 'Não autenticado') };
  if (!occ || (me.role !== 'GESTOR' && occ.requesterId !== me.id)) {
    return { error: fail(404, 'NOT_FOUND', 'Ocorrência não encontrada') };
  }
  return { me, occ };
}

function logChange(
  occId: string,
  meId: string,
  type: 'PRIORITY' | 'ASSIGNEE' | 'AWAITING_REPLY',
  from: string | null,
  to: string | null,
) {
  if (from === to) return;
  const list = changeLog.get(occId) ?? [];
  list.push({
    id: nextId('c'),
    type,
    from,
    to,
    note: null,
    changedAt: new Date().toISOString(),
    changedBy: userRef(meId),
  });
  changeLog.set(occId, list);
}

const userName = (id: string | null) =>
  id ? (users.find((u) => u.id === id)?.name ?? null) : null;

function unassignOpen(userId: string) {
  for (const occ of db.occurrences)
    if (occ.assigneeId === userId && OPEN.includes(occ.status)) occ.assigneeId = null;
}

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email === email.toLowerCase() && u.password === password);
    if (!user) return fail(401, 'UNAUTHORIZED', 'E-mail ou senha inválidos');
    if (!user.active)
      return fail(
        403,
        'USER_INACTIVE',
        'Usuário desativado. Fale com um gestor para reativar o acesso.',
      );
    return HttpResponse.json(session(user));
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    const { name, email, password } = (await request.json()) as {
      name: string;
      email: string;
      password: string;
    };
    if (users.some((u) => u.email === email.toLowerCase()))
      return fail(409, 'EMAIL_IN_USE', 'E-mail já cadastrado');
    const user = {
      id: nextId('u'),
      name,
      email: email.toLowerCase(),
      password,
      role: 'SOLICITANTE' as const,
      active: true,
      mustChangePassword: false,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    return HttpResponse.json(session(user), { status: 201 });
  }),

  http.get(`${API}/auth/me`, ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Token inválido');
    return HttpResponse.json(publicUser(users.find((u) => u.id === me.id)!));
  }),

  http.post(`${API}/auth/change-password`, async ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Token inválido');
    const user = users.find((u) => u.id === me.id)!;
    const { currentPassword, newPassword } = (await request.json()) as {
      currentPassword: string;
      newPassword: string;
    };
    if (user.password !== currentPassword)
      return fail(400, 'INVALID_PASSWORD', 'Senha atual incorreta');
    user.password = newPassword;
    user.mustChangePassword = false;
    return HttpResponse.json(session(user));
  }),

  http.get(`${API}/categories`, () => HttpResponse.json(categories)),

  http.get(`${API}/users/managers`, () =>
    HttpResponse.json(users.filter((u) => u.role === 'GESTOR' && u.active).map(publicUser)),
  ),

  http.get(`${API}/users`, ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Não autenticado');
    if (me.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const size = Number(url.searchParams.get('size') ?? 20);
    const q = url.searchParams.get('q')?.toLowerCase();
    const role = url.searchParams.get('role');
    const active = url.searchParams.get('active');
    const rows = users
      .filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q))
      .filter((u) => !role || u.role === role)
      .filter((u) => !active || String(u.active) === active)
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
    return HttpResponse.json({
      data: rows.slice((page - 1) * size, page * size).map(publicUser),
      meta: { page, size, total: rows.length, totalPages: Math.ceil(rows.length / size) },
    });
  }),

  http.post(`${API}/users`, async ({ request }) => {
    const me = viewer(request);
    if (me?.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    const body = (await request.json()) as {
      name: string;
      email: string;
      role: User['role'];
      password: string;
    };
    const email = body.email.trim().toLowerCase();
    if (users.some((u) => u.email === email))
      return fail(409, 'EMAIL_IN_USE', 'E-mail já cadastrado');
    const user: StoredUser = {
      id: nextId('u'),
      name: body.name.trim(),
      email,
      role: body.role,
      password: body.password,
      active: true,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    return HttpResponse.json(publicUser(user), { status: 201 });
  }),

  http.put(`${API}/users/:id`, async ({ request, params }) => {
    const me = viewer(request);
    if (me?.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    const user = users.find((u) => u.id === params.id);
    if (!user) return fail(404, 'NOT_FOUND', 'Usuário não encontrado');
    const body = (await request.json()) as {
      name: string;
      email: string;
      role: User['role'];
      password?: string;
    };
    const email = body.email.trim().toLowerCase();
    if (users.some((u) => u.email === email && u.id !== user.id))
      return fail(409, 'EMAIL_IN_USE', 'E-mail já cadastrado');
    if (user.id === me.id && body.role !== user.role)
      return fail(400, 'VALIDATION_ERROR', 'Você não pode alterar o próprio perfil');
    if (user.role === 'GESTOR' && body.role !== 'GESTOR') unassignOpen(user.id);
    Object.assign(user, { name: body.name.trim(), email, role: body.role });
    if (body.password) {
      user.password = body.password;
      user.mustChangePassword = user.id !== me.id;
    }
    return HttpResponse.json(publicUser(user));
  }),

  http.patch(`${API}/users/:id/active`, async ({ request, params }) => {
    const me = viewer(request);
    if (me?.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    const user = users.find((u) => u.id === params.id);
    if (!user) return fail(404, 'NOT_FOUND', 'Usuário não encontrado');
    if (user.id === me.id)
      return fail(400, 'VALIDATION_ERROR', 'Você não pode desativar a si mesmo');
    const { active } = (await request.json()) as { active: boolean };
    if (!active && user.role === 'GESTOR') unassignOpen(user.id);
    user.active = active;
    return HttpResponse.json(publicUser(user));
  }),

  http.get(`${API}/occurrences`, ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Não autenticado');
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const size = Number(url.searchParams.get('size') ?? 10);
    const q = url.searchParams.get('q')?.toLowerCase();
    const [field, dir] = (url.searchParams.get('sort') ?? 'createdAt:desc').split(':');
    let rows = db.occurrences.filter((o) => me.role === 'GESTOR' || o.requesterId === me.id);
    const params = url.searchParams;
    const statuses = params.get('status')?.split(',').filter(Boolean);
    if (statuses?.length) rows = rows.filter((o) => statuses.includes(o.status));
    for (const key of ['priority', 'categoryId'] as const) {
      const value = params.get(key);
      if (value) rows = rows.filter((o) => o[key] === value);
    }
    if (params.get('unassigned') === 'true') rows = rows.filter((o) => !o.assigneeId);
    else if (params.get('assigneeId'))
      rows = rows.filter((o) => o.assigneeId === params.get('assigneeId'));
    if (params.get('awaiting') === 'true') rows = rows.filter((o) => o.awaitingRequester);
    if (params.get('pendingRating') === 'true') {
      const pending = pendingRatings(me.id);
      rows = rows.filter((o) => pending.includes(o));
    }
    const from = params.get('createdFrom');
    const to = params.get('createdTo');
    if (from) rows = rows.filter((o) => Date.parse(o.createdAt) >= Date.parse(from));
    if (to) rows = rows.filter((o) => Date.parse(o.createdAt) <= Date.parse(to));
    if (q)
      rows = rows.filter((o) =>
        `${o.title} ${o.description} ${o.locationText}`.toLowerCase().includes(q),
      );
    const order = ['BAIXA', 'MEDIA', 'ALTA', 'URGENTE'];
    rows = [...rows].sort((a, b) => {
      const value = (o: typeof a) =>
        field === 'priority' ? order.indexOf(o.priority) : String(o[field as 'createdAt'] ?? '');
      const result = value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0;
      return dir === 'asc' ? result : -result;
    });
    const data = rows.slice((page - 1) * size, page * size).map((o) => {
      const {
        description: _d,
        latitude: _la,
        longitude: _lo,
        solution: _s,
        resolvedAt: _r,
        imageUrl: _i,
        rating: _ra,
        permissions: _p,
        ...item
      } = toDetail(o, me);
      return item;
    });
    return HttpResponse.json({
      data,
      meta: { page, size, total: rows.length, totalPages: Math.ceil(rows.length / size) },
    });
  }),

  http.post(`${API}/occurrences`, async ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Não autenticado');
    const pending = pendingRatings(me.id).length;
    if (pending > 0)
      return fail(
        422,
        'RATING_PENDING',
        'Avalie o atendimento das ocorrências resolvidas antes de registrar uma nova',
      );
    const form = await request.formData();
    const image = form.get('image');
    const now = new Date().toISOString();
    const occ = {
      id: nextId('a'),
      protocol: nextProtocol(),
      title: String(form.get('title')),
      description: String(form.get('description')),
      categoryId: String(form.get('categoryId')),
      locationText: String(form.get('locationText')),
      priority: String(form.get('priority') || 'MEDIA') as Priority,
      status: 'ABERTA' as OccurrenceStatus,
      requesterId: me.id,
      assigneeId: null,
      solution: null,
      resolvedAt: null,
      createdAt: now,
      updatedAt: now,
      image: image instanceof Blob ? image : null,
      rating: null,
      awaitingRequester: false,
      awaitingSince: null,
      history: [
        {
          id: nextId('h'),
          fromStatus: null,
          toStatus: 'ABERTA' as OccurrenceStatus,
          note: null,
          changedAt: now,
          changedBy: userRef(me.id),
        },
      ],
      comments: [],
    };
    db.occurrences.unshift(occ);
    return HttpResponse.json(toDetail(occ, me), { status: 201 });
  }),

  http.get(`${API}/occurrences/:id`, ({ request, params }) => {
    const result = accessible(request, String(params.id));
    return result.error ?? HttpResponse.json(toDetail(result.occ, result.me));
  }),

  http.get(`${API}/occurrences/:id/image`, ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    if (!result.occ.image) return fail(404, 'NOT_FOUND', 'Ocorrência sem imagem');
    return new HttpResponse(result.occ.image, {
      headers: { 'Content-Type': result.occ.image.type || 'image/png' },
    });
  }),

  http.get(`${API}/occurrences/:id/activity`, ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const statuses = result.occ.history.map((entry) => ({
      id: entry.id,
      type: 'STATUS' as const,
      from: entry.fromStatus,
      to: entry.toStatus,
      note: entry.note,
      changedAt: entry.changedAt,
      changedBy: entry.changedBy,
    }));
    const all = [...statuses, ...(changeLog.get(result.occ.id) ?? [])].sort(
      (a, b) => Date.parse(a.changedAt) - Date.parse(b.changedAt),
    );
    return HttpResponse.json(all);
  }),

  http.get(`${API}/occurrences/:id/history`, ({ request, params }) => {
    const result = accessible(request, String(params.id));
    return result.error ?? HttpResponse.json(result.occ.history);
  }),

  http.patch(`${API}/occurrences/:id/status`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const { me, occ } = result;
    const body = (await request.json()) as {
      status: OccurrenceStatus;
      note?: string;
      solution?: string;
    };
    if (!toDetail(occ, me).permissions.allowedTransitions.includes(body.status)) {
      return fail(422, 'INVALID_TRANSITION', 'Transição não permitida');
    }
    if (body.status === 'CANCELADA' && !body.note)
      return fail(400, 'VALIDATION_ERROR', 'Informe a observação');
    if (body.status === 'RESOLVIDA' && !body.solution)
      return fail(400, 'VALIDATION_ERROR', 'Informe a solução');
    const now = new Date().toISOString();
    occ.history.push({
      id: nextId('h'),
      fromStatus: occ.status,
      toStatus: body.status,
      note: body.note ?? null,
      changedAt: now,
      changedBy: userRef(me.id),
    });
    if (occ.status === 'ABERTA' && body.status === 'EM_ANALISE' && !occ.assigneeId) {
      logChange(occ.id, me.id, 'ASSIGNEE', null, userName(me.id));
      occ.assigneeId = me.id;
    }
    if (body.status === 'RESOLVIDA') {
      occ.solution = body.solution ?? null;
      occ.resolvedAt = now;
    }
    if (body.status === 'RESOLVIDA' || body.status === 'CANCELADA') {
      occ.awaitingRequester = false;
      occ.awaitingSince = null;
    }
    occ.status = body.status;
    occ.updatedAt = now;
    return HttpResponse.json(toDetail(occ, me));
  }),

  http.patch(`${API}/occurrences/:id/priority`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const next = ((await request.json()) as { priority: Priority }).priority;
    logChange(result.occ.id, result.me.id, 'PRIORITY', result.occ.priority, next);
    result.occ.priority = next;
    return HttpResponse.json(toDetail(result.occ, result.me));
  }),

  http.patch(`${API}/occurrences/:id/assignee`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const next = ((await request.json()) as { assigneeId: string | null }).assigneeId;
    logChange(
      result.occ.id,
      result.me.id,
      'ASSIGNEE',
      userName(result.occ.assigneeId),
      userName(next),
    );
    result.occ.assigneeId = next;
    return HttpResponse.json(toDetail(result.occ, result.me));
  }),

  http.get(`${API}/occurrences/:id/comments`, ({ request, params }) => {
    const result = accessible(request, String(params.id));
    return result.error ?? HttpResponse.json(result.occ.comments);
  }),

  http.post(`${API}/occurrences/:id/comments`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const { content, askRequester } = (await request.json()) as {
      content: string;
      askRequester?: boolean;
    };
    const { me, occ } = result;
    if (occ.status === 'CANCELADA')
      return fail(422, 'OCCURRENCE_CLOSED', 'Ocorrência cancelada não recebe comentários');
    if (askRequester) {
      if (me.role !== 'GESTOR' || occ.status === 'RESOLVIDA')
        return fail(422, 'OCCURRENCE_CLOSED', 'Não é possível pedir resposta nesta ocorrência');
      if (!occ.awaitingRequester) {
        logChange(occ.id, me.id, 'AWAITING_REPLY', 'false', 'true');
        occ.awaitingRequester = true;
        occ.awaitingSince = new Date().toISOString();
      }
    } else if (me.id === occ.requesterId && occ.awaitingRequester) {
      logChange(occ.id, me.id, 'AWAITING_REPLY', 'true', 'false');
      occ.awaitingRequester = false;
      occ.awaitingSince = null;
    }
    const comment = {
      id: nextId('m'),
      content,
      createdAt: new Date().toISOString(),
      author: userRef(result.me.id),
    };
    result.occ.comments.push(comment);
    return HttpResponse.json(comment, { status: 201 });
  }),

  http.patch(`${API}/occurrences/:id/awaiting`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    const { me, occ } = result;
    if (me.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    if (occ.status === 'RESOLVIDA' || occ.status === 'CANCELADA')
      return fail(422, 'OCCURRENCE_CLOSED', 'Ocorrência finalizada');
    const { awaiting } = (await request.json()) as { awaiting: boolean };
    occ.awaitingSince = awaiting ? (occ.awaitingSince ?? new Date().toISOString()) : null;
    logChange(occ.id, me.id, 'AWAITING_REPLY', String(occ.awaitingRequester), String(awaiting));
    occ.awaitingRequester = awaiting;
    return HttpResponse.json(toDetail(occ, me));
  }),

  http.post(`${API}/occurrences/:id/rating`, async ({ request, params }) => {
    const result = accessible(request, String(params.id));
    if (result.error) return result.error;
    if (result.occ.rating) return fail(409, 'ALREADY_RATED', 'Ocorrência já avaliada');
    const { score, comment } = (await request.json()) as { score: number; comment?: string };
    result.occ.rating = { score, comment: comment ?? null, createdAt: new Date().toISOString() };
    return HttpResponse.json(result.occ.rating, { status: 201 });
  }),

  http.get(`${API}/dashboard/summary`, ({ request }) => {
    const me = viewer(request);
    if (!me) return fail(401, 'UNAUTHORIZED', 'Não autenticado');
    if (me.role !== 'GESTOR') return fail(403, 'FORBIDDEN', 'Acesso negado');
    const all = db.occurrences;
    const count = <K extends string>(keys: K[], pick: (o: (typeof all)[number]) => K) =>
      Object.fromEntries(keys.map((k) => [k, all.filter((o) => pick(o) === k).length])) as Record<
        K,
        number
      >;
    const byStatus = count(
      ['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO', 'RESOLVIDA', 'CANCELADA'] as OccurrenceStatus[],
      (o) => o.status,
    );
    const resolved = all.filter((o) => o.resolvedAt);
    const ratings = all.filter((o) => o.rating).map((o) => o.rating!.score);
    return HttpResponse.json({
      total: all.length,
      open: byStatus.ABERTA + byStatus.EM_ANALISE + byStatus.EM_ATENDIMENTO,
      byStatus,
      byPriority: count(['BAIXA', 'MEDIA', 'ALTA', 'URGENTE'] as Priority[], (o) => o.priority),
      byCategory: categories
        .map((c) => ({
          categoryId: c.id,
          name: c.name,
          count: all.filter((o) => o.categoryId === c.id).length,
        }))
        .sort((a, b) => b.count - a.count),
      avgResolutionHours: resolved.length
        ? resolved.reduce(
            (sum, o) => sum + (Date.parse(o.resolvedAt!) - Date.parse(o.createdAt)) / 3600000,
            0,
          ) / resolved.length
        : null,
      avgRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
      ratingsCount: ratings.length,
      openOlderThan7Days: 0,
      unassignedOpen: all.filter((o) => !o.assigneeId && OPEN.includes(o.status)).length,
      awaitingRequester: all.filter((o) => o.awaitingRequester && OPEN.includes(o.status)).length,
      weekly: Array.from({ length: 8 }, (_, i) => {
        const week = new Date(Date.now() - (7 - i) * 7 * 24 * 3600 * 1000)
          .toISOString()
          .slice(0, 10);
        return { week, opened: [1, 3, 2, 4, 2, 5, 3, 4][i], resolved: [0, 2, 2, 3, 2, 3, 4, 3][i] };
      }),
    });
  }),
];
