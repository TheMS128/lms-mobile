import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { ApiError } from 'lms-client';
import { API_URL } from '@/config';
import { authHeaders, reportUnauthorized, STALL_TIMEOUT } from './client';

export const lectureFilePath = (lectureId: number, fileId: number) =>
  `/subjects/download-lecture?id=${lectureId}&fileId=${fileId}`;

export const labFilePath = (labId: number, fileId: number) =>
  `/subjects/download-lab-attachment?id=${labId}&fileId=${fileId}`;

export const submissionFilePath = (fileId: number) => `/labs/submission-file?fileId=${fileId}`;

/**
 * Скачивает файл во временный каталог и передаёт его другому приложению.
 *
 * @param onProgress доля от 0 до 1 или null, если сервер не сообщил размер
 */
export async function downloadAndShare(path: string, name: string, onProgress: (share: number | null) => void) {
  const abort = new AbortController();
  const stop = () => abort.abort();
  let timer = setTimeout(stop, STALL_TIMEOUT);
  const headers = authHeaders();

  const target = emptyTarget(name);
  let file: File;
  try {
    file = await File.downloadFileAsync(API_URL + path, target, {
      headers,
      signal: abort.signal,
      onProgress: ({ bytesWritten, totalBytes }) => {
        clearTimeout(timer);
        timer = setTimeout(stop, STALL_TIMEOUT);
        onProgress(totalBytes > 0 ? bytesWritten / totalBytes : null);
      },
    });
  } catch (error) {
    // Код ответа библиотека сообщает только в тексте ошибки.
    const status = Number(/status:? (\d{3})/i.exec(String(error))?.[1]);
    if (status === 401) {
      reportUnauthorized(headers.Authorization);
    }
    throw status ? new ApiError(status) : error;
  } finally {
    clearTimeout(timer);
  }
  await Sharing.shareAsync(file.uri, { dialogTitle: name });
}

/** Сохраняет полученные данные во временный каталог и передаёт файл другому приложению. */
export async function shareData(name: string, data: ArrayBuffer) {
  const file = emptyTarget(name);
  await file.write(data);
  await Sharing.shareAsync(file.uri, { dialogTitle: name });
}

/** Место для файла во временном каталоге. Прежние файлы больше не нужны: их уже передали другому приложению. */
function emptyTarget(name: string) {
  const folder = new Directory(Paths.cache, 'downloads');
  if (folder.exists) {
    folder.delete();
  }
  folder.create({ intermediates: true });
  return new File(folder, safeName(name));
}

/** Имя приходит с сервера, поэтому разделители каталогов в нём недопустимы. */
// eslint-disable-next-line no-control-regex -- управляющие символы в имени файла тоже недопустимы
const safeName = (name: string) => name.replace(/[\\/:*?"<>|%#\u0000-\u001f]/g, '_').replace(/^\.+/, '_') || 'file';
