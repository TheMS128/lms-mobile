import { ApiError, createLmsApi } from 'lms-client';
import { API_URL } from '@/config';

/** Сколько ждать ответа сервера (п. 4.4.3 ТЗ). */
const TIMEOUT = 15_000;
/** Сколько ждать, если передача файла не продвигается (п. 4.4.3 ТЗ). */
export const STALL_TIMEOUT = 30_000;

let token: string | null = null;
let onExpired: () => void = () => {};

export const authHeaders = (): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

export const setToken = (value: string | null) => {
  token = value;
};

/** Вызывается, когда сервер перестал принимать токен. */
export const setExpiredHandler = (handler: () => void) => {
  onExpired = handler;
};

/** Сообщает об отказе по токену. Ответ на запрос с прежним токеном новый вход не закрывает. */
export function reportUnauthorized(sentToken: string | null | undefined) {
  if (token !== null && sentToken === `Bearer ${token}`) {
    onExpired();
  }
}

export const api = createLmsApi({
  baseUrl: API_URL,
  timeout: TIMEOUT,
  headers: authHeaders,
  onUnauthorized: (request) => reportUnauthorized(request.headers.get('Authorization')),
});

/** Сообщение об ошибке для пользователя. */
export function describeError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Нет связи с сервером. Проверьте подключение к сети и повторите.';
  }
  if (error.detail) {
    return error.detail;
  }
  switch (error.status) {
    case 403:
      return 'Недостаточно прав для этого действия.';
    case 404:
      return 'Данные не найдены. Возможно, их удалили.';
    case 413:
      return 'Файлы слишком большие.';
    default:
      return `Сервер не смог выполнить запрос (код ${error.status}).`;
  }
}
