import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadSolution, type LocalFile } from '@/api/upload';
import { deleteCopy } from '@/files/usePickedFiles';
import { useTransfer } from '@/files/useTransfer';

/** Отправка решения с долей переданного. Уход с экрана её прерывает. */
export function useSubmission(labId: number) {
  const queryClient = useQueryClient();
  const { share, transfer } = useTransfer();

  const mutation = useMutation({
    networkMode: 'always',
    mutationFn: (files: LocalFile[]) => transfer((options) => uploadSolution(labId, files, options)),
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
