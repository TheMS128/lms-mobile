import type { Session } from 'lms-client';

type Reply = { status: number; body?: unknown };
type Call = { route: string; body: unknown };

let replies: Record<string, Reply> = {};
let calls: Call[] = [];
let online = true;
/** Запросы, ответ на которые тест не описал. */
export let unexpected: string[] = [];

/** Задаёт ответ на запрос вида «GET /api/subjects». Повторный вызов заменяет прежний ответ. */
export const reply = <T>(route: string, body: T, status = 200) => {
  replies[route] = { status, body };
};

/** Отказ с объяснением, как его присылает сервер. */
export const refuse = (route: string, status: number, detail?: string) => reply(route, { status, detail }, status);

export const session = (role: Session['role'], change: Partial<Session> = {}) =>
  reply<Session>('GET /api/session', {
    role,
    fullName: 'Иванова Анна',
    email: 'anna@test.com',
    group: role === 'ROLE_STUDENT' ? 'ПРИ-123' : null,
    csrf: null,
    ...change,
  });

export const setOnline = (value: boolean) => {
  online = value;
};

/** Тела запросов, отправленных по этому адресу. У форм с файлами это поля и имена файлов. */
export const sent = (route: string) => calls.filter((call) => call.route === route).map(({ body }) => body);

export function resetServer() {
  replies = {};
  calls = [];
  unexpected = [];
  online = true;
}

/** Наружу запросы не уходят. */
function answer(method: string, url: string, body: unknown): Reply {
  if (!online) {
    throw new TypeError('Network request failed');
  }
  const route = `${method} ${new URL(url).pathname}`;
  calls.push({ route, body });
  const found = replies[route];
  if (!found) {
    unexpected.push(route);
    return { status: 501 };
  }
  return found;
}

export async function serverFetch(request: Request): Promise<Response> {
  const text = await request.text();
  const { status, body } = answer(request.method, request.url, text ? JSON.parse(text) : undefined);
  return new Response(body === undefined ? null : body instanceof ArrayBuffer ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', Date: new Date().toUTCString() },
  });
}

type Part = { fieldName: string; string?: string; name?: string };

/** XMLHttpRequest, на котором приложение отправляет формы с файлами. */
export class ServerRequest {
  upload: { onprogress?: (event: { loaded: number; total: number }) => void } = {};
  status = 0;
  responseText = '';
  onload?: () => void;
  onerror?: () => void;
  onloadend?: () => void;
  private method = '';
  private url = '';

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  setRequestHeader() {}

  abort() {}

  send(form: { getParts(): Part[] }) {
    const parts = form.getParts().map(({ fieldName, string, name }) => [fieldName, string ?? name]);
    setTimeout(() => {
      try {
        const { status, body } = answer(this.method, this.url, parts);
        this.status = status;
        this.responseText = JSON.stringify(body);
        this.onload?.();
      } catch {
        this.onerror?.();
      }
      this.onloadend?.();
    }, 0);
  }
}
