import { useCallback, useState } from 'react';
import type { Loading } from '@/ui/LoadState';

type Source = Loading & { isSuccess: boolean; isFetchedAfterMount: boolean };

/**
 * Данные для экрана с формой. Форма заполняется один раз, поэтому ждёт, пока свежими станут и запись, и списки выбора.
 *
 * @param record запись, которую меняют; у новой её нет
 * @param lists  запросы списков, их число у экрана постоянное
 */
export function useFormQuery<T>(record: (Source & { data: T | undefined }) | undefined, lists: Source[]) {
  const sources = record ? [record, ...lists] : lists;
  const fresh = sources.every((source) => source.isSuccess && source.isFetchedAfterMount);
  const [loaded, setLoaded] = useState<{ record: T | undefined }>();
  if (!loaded && fresh) {
    // Запись запоминается: после удаления запрос остался бы без данных, а форма ещё закрывается.
    setLoaded({ record: record?.data });
  }
  return {
    data: loaded,
    error: sources.find(({ error }) => error)?.error ?? null,
    isFetching: sources.some(({ isFetching }) => isFetching),
    refetch: useCallback(
      () => Promise.all(sources.map(({ refetch }) => refetch())),
      // Сами функции запросов постоянны, а массив каждый раз новый.
      sources.map(({ refetch }) => refetch),
    ),
  };
}
