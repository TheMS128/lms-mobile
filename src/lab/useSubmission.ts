import { useMutation, useQueryClient } from '@tanstack/react-query';
import { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { uploadSolution, type LocalFile } from '@/api/upload';

/** Отправка решения с долей переданного. Уход с экрана её прерывает. */
export function useSubmission(labId: number) {
  const queryClient = useQueryClient();
  const [share, setShare] = useState(0);
  const abort = useRef<AbortController>(undefined);
  useEffect(() => () => abort.current?.abort(), []);

  const mutation = useMutation({
    networkMode: 'always',
    mutationFn: (files: LocalFile[]) => {
      setShare(0);
      abort.current = new AbortController();
      return uploadSolution(labId, files, { signal: abort.current.signal, onProgress: setShare });
    },
    onSuccess: (lab, files) => {
      queryClient.setQueryData(['lab', labId], lab);
      void queryClient.invalidateQueries({ queryKey: ['course', lab.subjectId] });
      files.forEach(deleteCopy);
    },
    // Связь могла пропасть, когда сервер уже принял решение.
    onError: () => void queryClient.invalidateQueries({ queryKey: ['lab', labId] }),
  });
  return { ...mutation, share };
}

/** Выбранный файл копируется во временный каталог, после отправки копия не нужна. */
export function deleteCopy({ uri }: LocalFile) {
  const file = new File(uri);
  if (file.exists) {
    file.delete();
  }
}
