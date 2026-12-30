import { useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { api, setExpiredHandler, setToken } from './client';

const KEY = 'access-token';

type Status = 'loading' | 'signedOut' | 'signedIn';

type Auth = {
  status: Status;
  /** Прошлый вход закончился сам: истёк срок или доступ отозван. */
  expired: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = use(AuthContext);
  if (!auth) {
    throw new Error('useAuth вызван вне AuthProvider');
  }
  return auth;
}

/** Хранит токен в защищённом хранилище системы. Пароль на устройстве не сохраняется. */
export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');
  const [expired, setExpired] = useState(false);

  const forget = useCallback(async () => {
    setToken(null);
    setStatus('signedOut');
    // Данные прежнего пользователя не должны достаться следующему.
    queryClient.clear();
    await SecureStore.deleteItemAsync(KEY);
  }, [queryClient]);

  useEffect(() => {
    setExpiredHandler(() => {
      setExpired(true);
      void forget();
    });
    SecureStore.getItemAsync(KEY)
      // Запись, которую не удалось расшифровать, равносильна её отсутствию.
      .catch(() => null)
      .then((saved) => {
        setToken(saved);
        setStatus(saved ? 'signedIn' : 'signedOut');
      });
  }, [forget]);

  const auth = useMemo<Auth>(
    () => ({
      status,
      expired,
      signIn: async (email, password) => {
        const { token } = await api.signIn(email, password);
        await SecureStore.setItemAsync(KEY, token);
        setToken(token);
        setExpired(false);
        setStatus('signedIn');
      },
      signOut: async () => {
        // Без связи токен останется на сервере, но истечёт сам; с устройства он удаляется в любом случае.
        await api.signOut().catch(() => undefined);
        setExpired(false);
        await forget();
      },
    }),
    [status, expired, forget],
  );

  return <AuthContext value={auth}>{children}</AuthContext>;
}
