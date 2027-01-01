import { ApiError } from 'lms-client';
import { setExpiredHandler, setToken } from './client';
import { uploadLab, uploadLecture, uploadSolution } from './upload';

type Part = { uri?: string; string?: string; fieldName: string; headers: Record<string, string> };

/** Запрос, ответ на который задаёт тест. */
class FakeRequest {
  static last: FakeRequest;
  upload: { onprogress?: (event: { loaded: number; total: number }) => void } = {};
  headers: Record<string, string> = {};
  parts: Part[] = [];
  status = 0;
  responseText = '';
  onload?: () => void;
  onabort?: () => void;
  onloadend?: () => void;

  constructor() {
    FakeRequest.last = this;
  }

  target = '';

  open(method: string, url: string) {
    this.target = `${method} ${new URL(url).pathname}`;
  }

  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }

  send(form: { getParts(): Part[] }) {
    this.parts = form.getParts();
  }

  abort() {
    this.onabort?.();
    this.onloadend?.();
  }

  answer(status: number, body: string) {
    this.status = status;
    this.responseText = body;
    this.onload?.();
    this.onloadend?.();
  }
}

const original = globalThis.XMLHttpRequest;
const files = [{ uri: 'file:///1', name: 'Отчёт "1".docx', size: 1 }];
const start = (onProgress = jest.fn(), abort = new AbortController()) => {
  const result = uploadSolution(5, files, { signal: abort.signal, onProgress });
  return { result, onProgress, abort, request: FakeRequest.last };
};

beforeEach(() => {
  jest.useFakeTimers();
  globalThis.XMLHttpRequest = FakeRequest as unknown as typeof XMLHttpRequest;
  setToken('t');
});
afterEach(() => {
  jest.useRealTimers();
  globalThis.XMLHttpRequest = original;
  setToken(null);
});

test('имя файла уходит без кодирования, ответ — страница работы', async () => {
  const { result, request, onProgress } = start();
  request.upload.onprogress?.({ loaded: 1, total: 4 });
  request.answer(200, '{"id":5}');

  await expect(result).resolves.toEqual({ id: 5 });
  expect(onProgress).toHaveBeenCalledWith(0.25);
  expect(request.headers.Authorization).toBe('Bearer t');
  expect(request.parts[0]?.headers['content-disposition']).toBe('form-data; name="files"; filename="Отчёт _1_.docx"');
});

test('лекция уходит с полями и файлами: новая в предмет, существующая по своему адресу', () => {
  const fields: [string, string][] = [
    ['title', 'Индексы'],
    ['removedFileIds', '3'],
    ['removedFileIds', '4'],
  ];
  const options = { signal: new AbortController().signal, onProgress: jest.fn() };

  void uploadLecture({ subjectId: 7 }, { fields, files }, options).catch(() => {});
  expect(FakeRequest.last.target).toBe('POST /api/subjects/7/lectures');
  expect(FakeRequest.last.parts.map(({ fieldName, string, uri }) => [fieldName, string ?? uri])).toEqual([
    ...fields,
    ['files', 'file:///1'],
  ]);

  void uploadLecture({ subjectId: 7, id: 1 }, { fields, files: [] }, options).catch(() => {});
  expect(FakeRequest.last.target).toBe('PUT /api/lectures/1');
});

test('практическая работа уходит в предмет или по своему адресу', () => {
  const options = { signal: new AbortController().signal, onProgress: jest.fn() };

  void uploadLab({ subjectId: 7 }, { files: [] }, options).catch(() => {});
  expect(FakeRequest.last.target).toBe('POST /api/subjects/7/labs');
  void uploadLab({ subjectId: 7, id: 2 }, { files: [] }, options).catch(() => {});
  expect(FakeRequest.last.target).toBe('PUT /api/labs/2/settings');
});

test('отказ сервера приходит с объяснением', async () => {
  const { result, request } = start();
  request.answer(409, '{"detail":"Работа уже оценена"}');

  await expect(result).rejects.toEqual(new ApiError(409, 'Работа уже оценена'));
});

test('ответ не в JSON остаётся отказом с кодом', async () => {
  const { result, request } = start();
  request.answer(413, '<html>');

  await expect(result).rejects.toMatchObject({ status: 413, detail: undefined });
});

test('код 401 завершает сеанс', async () => {
  const expired = jest.fn();
  setExpiredHandler(expired);
  const { result, request } = start();
  request.answer(401, '');

  await expect(result).rejects.toMatchObject({ status: 401 });
  expect(expired).toHaveBeenCalledTimes(1);
});

test('передача прерывается через 30 секунд без продвижения', async () => {
  const { result, request } = start();
  const failed = jest.fn();
  result.catch(failed);

  await jest.advanceTimersByTimeAsync(29_000);
  request.upload.onprogress?.({ loaded: 1, total: 4 });
  await jest.advanceTimersByTimeAsync(29_000);
  expect(failed).not.toHaveBeenCalled();

  await jest.advanceTimersByTimeAsync(1_000);
  expect(failed).toHaveBeenCalledTimes(1);
});

test('уход с экрана прерывает передачу', async () => {
  const { result, abort } = start();
  abort.abort();

  await expect(result).rejects.toThrow('Передача прервана');
});
