import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ApiError, LmsProvider } from 'lms-client';
import { useEffect } from 'react';
import { api } from '@/api/client';
import { AuthProvider, useAuth } from '@/api/session';
import { colors } from '@/ui/theme';

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Отказ сервера повтор не исправит. При сбое сети хватит одной попытки: дальше есть кнопка «Повторить».
      retry: (count, error) => count < 1 && error instanceof ApiError && error.status >= 500,
      networkMode: 'always',
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <LmsProvider value={api}>
        <AuthProvider>
          <StatusBar style="dark" />
          <Screens />
        </AuthProvider>
      </LmsProvider>
    </QueryClientProvider>
  );
}

function Screens() {
  const { status } = useAuth();
  const loading = status === 'loading';

  useEffect(() => {
    if (!loading) {
      SplashScreen.hide();
    }
  }, [loading]);

  // До чтения токена неизвестно, какой экран открывать.
  if (loading) {
    return null;
  }
  return (
    <Stack screenOptions={{ headerTintColor: colors.primary, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={status === 'signedIn'}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="subject/[id]" options={{ title: 'Предмет' }} />
        <Stack.Screen name="statistics/[id]" options={{ title: 'Статистика' }} />
        <Stack.Screen name="course-statistics/[id]" options={{ title: 'Статистика' }} />
        <Stack.Screen name="subject-access/[id]" options={{ title: 'Публикация и группы' }} />
        <Stack.Screen name="lecture/new" options={{ title: 'Новая лекция' }} />
        <Stack.Screen name="lecture/[id]" options={{ title: 'Лекция' }} />
        <Stack.Screen name="test/[id]/index" options={{ title: 'Тест' }} />
        <Stack.Screen name="test/[id]/attempt" options={{ title: 'Тест' }} />
        <Stack.Screen name="test/new" options={{ title: 'Новый тест' }} />
        <Stack.Screen name="test/[id]/edit" options={{ title: 'Настройки теста' }} />
        <Stack.Screen name="test/[id]/question/new" options={{ title: 'Новый вопрос' }} />
        <Stack.Screen name="test/[id]/question/[question]" options={{ title: 'Вопрос' }} />
        <Stack.Screen name="lab/[id]" options={{ title: 'Практическая работа' }} />
        <Stack.Screen name="lab/new" options={{ title: 'Новая работа' }} />
        <Stack.Screen name="lab/[id]/edit" options={{ title: 'Практическая работа' }} />
        <Stack.Screen name="review/[id]/index" options={{ title: 'Проверка решений' }} />
        <Stack.Screen name="review/[id]/[submission]" options={{ title: 'Решение студента' }} />
        <Stack.Screen name="test-results/[id]" options={{ title: 'Результаты студентов' }} />
        <Stack.Screen name="gradebook/[id]/index" options={{ title: 'Ведомость' }} />
        <Stack.Screen name="gradebook/[id]/[student]" options={{ title: 'Итоговая оценка' }} />
        <Stack.Screen name="account/new" options={{ title: 'Новая учётная запись' }} />
        <Stack.Screen name="account/[id]" options={{ title: 'Учётная запись' }} />
        <Stack.Screen name="group/new" options={{ title: 'Новая группа' }} />
        <Stack.Screen name="group/[id]" options={{ title: 'Учебная группа' }} />
        <Stack.Screen name="subject-record/new" options={{ title: 'Новый предмет' }} />
        <Stack.Screen name="subject-record/[id]" options={{ title: 'Предмет' }} />
        <Stack.Screen name="result/[id]" options={{ title: 'Результат теста' }} />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Screen name="help/index" options={{ title: 'Справка' }} />
      <Stack.Screen name="help/[chapter]" options={{ title: 'Справка' }} />
    </Stack>
  );
}
