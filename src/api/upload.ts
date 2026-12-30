import { ApiError, type Lab } from 'lms-client';
import { API_URL } from '@/config';
import { authHeaders, reportUnauthorized, STALL_TIMEOUT } from './client';

export type LocalFile = { uri: string; name: string; size: number; type?: string };

type Options = { signal: AbortSignal; onProgress: (share: number) => void };

/**
 * Отправляет новую версию решения и возвращает обновлённую страницу работы.
 * Запрос собран на XMLHttpRequest: fetch не сообщает, сколько уже передано.
 */
export function uploadSolution(labId: number, files: LocalFile[], { signal, onProgress }: Options): Promise<Lab> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const stop = () => request.abort();
    let timer = setTimeout(stop, STALL_TIMEOUT);
    const headers = authHeaders();

    request.upload.onprogress = ({ loaded, total }) => {
      clearTimeout(timer);
      timer = setTimeout(stop, STALL_TIMEOUT);
      onProgress(total > 0 ? Math.min(loaded / total, 1) : 0);
    };
    request.onload = () => {
      const body = parse(request.responseText);
      if (request.status === 401) {
        reportUnauthorized(headers.Authorization);
      }
      if (request.status >= 200 && request.status < 300 && body) {
        resolve(body as Lab);
      } else {
        reject(new ApiError(request.status, typeof body?.detail === 'string' ? body.detail : undefined));
      }
    };
    request.onerror = () => reject(new Error('Сеть недоступна'));
    request.onabort = () => reject(new Error('Передача прервана'));
    request.onloadend = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    };
    signal.addEventListener('abort', stop);

    request.open('POST', `${API_URL}/api/labs/${labId}/submissions`);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.send(new SolutionForm(files));
  });
}

/** React Native кодирует имена файлов процентами, а сервер ждёт их как есть, иначе кириллица в них портится. */
class SolutionForm extends FormData {
  constructor(private readonly files: LocalFile[]) {
    super();
  }

  getParts() {
    return this.files.map(({ uri, name, type = 'application/octet-stream' }) => ({
      uri,
      name,
      type,
      fieldName: 'files',
      headers: {
        'content-disposition': `form-data; name="files"; filename="${name.replace(/["\\\r\n]/g, '_')}"`,
        'content-type': type,
      },
    }));
  }
}

function parse(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
