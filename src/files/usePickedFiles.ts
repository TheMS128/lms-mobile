import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useState } from 'react';
import type { LocalFile } from '@/api/upload';
import { sortFiles } from './files';

/**
 * Файлы, выбранные на телефоне: их можно добавлять по частям и убирать до отправки.
 *
 * @param accept принимаемые расширения через запятую; без них тип файла проверит сервер
 */
export function usePickedFiles(accept?: string) {
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [problem, setProblem] = useState<string>();

  const add = async () => {
    try {
      const { assets } = await getDocumentAsync({ multiple: true });
      if (!assets) {
        return;
      }
      const picked = assets.map(({ uri, name, size, mimeType }) => ({
        uri,
        name,
        size: size ?? new File(uri).size,
        type: mimeType,
      }));
      const { suitable, rejected } =
        accept === undefined ? { suitable: picked, rejected: [] } : sortFiles(picked, accept);
      rejected.forEach(deleteCopy);
      setFiles((current) => [...current, ...suitable]);
      setProblem(
        rejected.length > 0
          ? `Не добавлены, такой тип не принимается: ${rejected.map(({ name }) => name).join(', ')}. ` +
              'Если файл нужен, приложите его в архиве.'
          : undefined,
      );
    } catch {
      setProblem('Не удалось прочитать файл. Выберите его ещё раз.');
    }
  };

  const remove = (file: LocalFile) => {
    deleteCopy(file);
    setFiles((current) => current.filter((other) => other !== file));
    setProblem(undefined);
  };

  return { files, problem, setProblem, add, remove, clear: () => setFiles([]) };
}

/** Выбранный файл копируется во временный каталог, после отправки копия не нужна. */
export function deleteCopy({ uri }: LocalFile) {
  const file = new File(uri);
  if (file.exists) {
    file.delete();
  }
}
