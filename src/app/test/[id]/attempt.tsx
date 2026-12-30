import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { ApiError, useAttempt } from 'lms-client';
import { AttemptForm } from '@/testing/AttemptForm';
import { LoadState } from '@/ui/LoadState';

export default function AttemptScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const query = useAttempt(id);

  // Попытка не начата или уже завершена.
  if (query.error instanceof ApiError && query.error.status === 409) {
    return <Redirect href={{ pathname: '/test/[id]', params: { id } }} />;
  }
  return (
    <>
      <Stack.Screen options={{ title: query.data?.title ?? 'Тест' }} />
      {query.data ? (
        <AttemptForm
          key={query.data.id}
          attempt={query.data}
          onFinished={() => router.replace({ pathname: '/result/[id]', params: { id: query.data.id } })}
        />
      ) : (
        <LoadState query={query} />
      )}
    </>
  );
}
