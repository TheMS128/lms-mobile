import { QueryClient } from '@tanstack/react-query';
import { ApiError } from 'lms-client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Отказ сервера повтор не исправит. При сбое сети хватит одной попытки: дальше есть кнопка «Повторить».
      retry: (count, error) => count < 1 && error instanceof ApiError && error.status >= 500,
      networkMode: 'always',
    },
  },
});
