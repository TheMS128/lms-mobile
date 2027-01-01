import { configure } from 'expo-router/testing-library';
import { Alert } from 'react-native';
import { setToken } from '@/api/client';
import { queryClient } from '@/api/queryClient';
import { resetFiles } from './files';
import { resetServer, ServerRequest, serverFetch, unexpected } from './server';

jest.mock('expo-secure-store', () => {
  const values = new Map<string, string>();
  return {
    values,
    getItemAsync: async (key: string) => values.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void values.set(key, value),
    deleteItemAsync: async (key: string) => void values.delete(key),
  };
});
jest.mock('expo-file-system', () => jest.requireActual('./files'));
jest.mock('expo-sharing', () => ({
  shareAsync: async (uri: string) => void jest.requireActual('./files').shared.push(uri.split('/').at(-1)),
}));
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () => ({ assets: jest.requireActual('./files').picked, canceled: false }),
}));

// Первый показ экрана собирает его код, на загруженной машине это дольше обычной секунды.
configure({ asyncUtilTimeout: 5_000 });

beforeEach(() => {
  resetServer();
  resetFiles();
  globalThis.fetch = serverFetch as typeof fetch;
  globalThis.XMLHttpRequest = ServerRequest as unknown as typeof XMLHttpRequest;
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  const requests = unexpected;
  queryClient.clear();
  setToken(null);
  jest.requireMock('expo-secure-store').values.clear();
  expect(requests).toEqual([]);
});
