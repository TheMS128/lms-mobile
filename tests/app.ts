import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { router, type Href } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Alert } from 'react-native';

/**
 * Запускает приложение целиком.
 *
 * @param url экран, который открывается поверх профиля: после сохранения форма возвращается на него
 * @param signedIn на устройстве уже есть токен, как при повторном запуске после входа
 */
export async function openApp({ url, signedIn = true }: { url?: Href; signedIn?: boolean } = {}) {
  if (signedIn) {
    await SecureStore.setItemAsync('access-token', 'token-1');
  }
  await renderRouter('./src/app', { initialUrl: url ? '/profile' : '/' });
  if (url) {
    await screen.findByText('Выйти');
    await act(async () => router.push(url));
  }
}

export const press = async (name: string | RegExp, role = 'button') =>
  void (await fireEvent.press(await screen.findByRole(role as 'button', { name })));

export const type = async (label: string | RegExp, text: string) =>
  void (await fireEvent.changeText(await screen.findByLabelText(label), text));

/** Нажимает кнопку в системном окне, которое должно быть открыто. */
export async function answerAlert(title: string, button: string) {
  const [shown, , buttons] = jest.mocked(Alert.alert).mock.lastCall ?? [];
  expect(shown).toBe(title);
  const choice = buttons?.find(({ text }) => text === button);
  expect(choice).toBeDefined();
  await act(async () => choice!.onPress?.());
}
