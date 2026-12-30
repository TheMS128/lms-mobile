import { ApiError, type Lab, type LabSettings, type Lecture } from 'lms-client';
import { API_URL } from '@/config';
import { authHeaders, reportUnauthorized, STALL_TIMEOUT } from './client';

export type LocalFile = { uri: string; name: string; size: number; type?: string };

export type TransferOptions = { signal: AbortSignal; onProgress: (share: number) => void };

/** Форма с файлами: поля и файлы, которые уйдут в поле files. */
type UploadForm = { fields?: [name: string, value: string][]; files: LocalFile[] };

/** Отправляет новую версию решения и возвращает обновлённую страницу работы. */
export const uploadSolution = (labId: number, files: LocalFile[], options: TransferOptions) =>
  upload<Lab>('POST', `/api/labs/${labId}/submissions`, { files }, options);

/** Новый материал создаётся в предмете, а с id меняется существующий. */
type Target = { subjectId: number; id?: number };

export const uploadLecture = (
  { subjectId, id }: Target,
  form: UploadForm,
  options: TransferOptions,
) =>
  id === undefined
    ? upload<Lecture>('POST', `/api/subjects/${subjectId}/lectures`, form, options)
    : upload<Lecture>('PUT', `/api/lectures/${id}`, form, options);

export const uploadLab = ({ subjectId, id }: Target, form: UploadForm, options: TransferOptions) =>
  id === undefined
    ? upload<LabSettings>('POST', `/api/subjects/${subjectId}/labs`, form, options)
    : upload<LabSettings>('PUT', `/api/labs/${id}/settings`, form, options);

/** Запрос собран на XMLHttpRequest: fetch не сообщает, сколько уже передано. */
function upload<T>(
  method: 'POST' | 'PUT',
  path: string,
  { fields = [], files }: UploadForm,
  { signal, onProgress }: TransferOptions,
): Promise<T> {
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
        resolve(body as T);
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

    request.open(method, API_URL + path);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.send(new FileForm(fields, files));
  });
}

/** React Native кодирует имена файлов процентами, а сервер ждёт их как есть, иначе кириллица в них портится. */
class FileForm extends FormData {
  constructor(
    private readonly fields: [name: string, value: string][],
    private readonly files: LocalFile[],
  ) {
    super();
  }

  getParts() {
    const fields = this.fields.map(([name, string]) => ({
      string,
      fieldName: name,
      headers: { 'content-disposition': `form-data; name="${name}"` },
    }));
    const files = this.files.map(({ uri, name, type = 'application/octet-stream' }) => ({
      uri,
      name,
      type,
      fieldName: 'files',
      headers: {
        'content-disposition': `form-data; name="files"; filename="${name.replace(/["\\\r\n]/g, '_')}"`,
        'content-type': type,
      },
    }));
    return [...fields, ...files];
  }
}

function parse(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
