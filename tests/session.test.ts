import { screen } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';
import type { Session } from 'lms-client';
import { version } from '../package.json';
import { openApp, press, type } from './app';
import { refuse, reply, sent, session, setOnline } from './server';

const enter = async () => {
  await type('Электронная почта', ' anna@test.com ');
  await type('Пароль', 'secret-1');
  await press('Войти');
};

test('вход открывает главный экран и сохраняет только токен', async () => {
  session('ROLE_TEACHER');
  reply('POST /api/auth/token', { token: 'token-2', expiresAt: '2027-01-01T00:00:00Z' });
  reply('GET /api/subjects', []);
  await openApp({ signedIn: false });
  await enter();

  expect(await screen.findByText('Предметов пока нет.')).toBeOnTheScreen();
  expect(sent('POST /api/auth/token')).toEqual([{ email: 'anna@test.com', password: 'secret-1' }]);
  expect([...jest.requireMock('expo-secure-store').values]).toEqual([['access-token', 'token-2']]);
});

test.each([
  [401, undefined, 'Не удалось войти. Проверьте почту и пароль.'],
  [403, 'Учётная запись заблокирована.', 'Учётная запись заблокирована.'],
  [429, undefined, 'Слишком много попыток входа. Повторите позже.'],
])('отказ во входе с кодом %i объясняется', async (status, detail, message) => {
  refuse('POST /api/auth/token', status, detail);
  await openApp({ signedIn: false });
  await enter();

  expect(await screen.findByText(message)).toBeOnTheScreen();
  expect(await SecureStore.getItemAsync('access-token')).toBeNull();
});

test('без связи показаны сообщение и повтор, повтор загружает данные', async () => {
  session('ROLE_TEACHER');
  reply('GET /api/subjects', []);
  setOnline(false);
  await openApp();

  expect(await screen.findByText(/^Нет связи с сервером/)).toBeOnTheScreen();
  setOnline(true);
  await press('Повторить');
  expect(await screen.findByText('Предметов пока нет.')).toBeOnTheScreen();
});

test('закончившийся сеанс открывает вход и стирает токен', async () => {
  refuse('GET /api/session', 401);
  await openApp();

  expect(await screen.findByText('Сеанс завершён. Войдите снова.')).toBeOnTheScreen();
  expect(await SecureStore.getItemAsync('access-token')).toBeNull();
});

test('выход стирает токен, даже если связи нет', async () => {
  session('ROLE_STUDENT');
  reply('GET /api/deadlines', []);
  reply('GET /api/subjects', []);
  await openApp();
  await press(/Профиль/);

  expect(await screen.findByText('Группа: ПРИ-123')).toBeOnTheScreen();
  expect(screen.getByText(`Версия приложения: ${version}`)).toBeOnTheScreen();
  setOnline(false);
  await press('Выйти');
  expect(await screen.findByLabelText('Пароль')).toBeOnTheScreen();
  expect(await SecureStore.getItemAsync('access-token')).toBeNull();
});

test('справка открывается без входа и без связи', async () => {
  setOnline(false);
  await openApp({ signedIn: false });
  await press('Справка');
  await press('Студенту');

  expect(await screen.findByText('Практические работы')).toBeOnTheScreen();
});

const TABS: [Session['role'], string[]][] = [
  ['ROLE_STUDENT', ['Предметы', 'Справка', 'Профиль']],
  ['ROLE_TEACHER', ['Предметы', 'Справка', 'Профиль']],
  ['ROLE_DEANERY', ['Отчёты', 'Справка', 'Профиль']],
  ['ROLE_ADMIN', ['Предметы', 'Отчёты', 'Данные', 'Справка', 'Профиль']],
];

test.each(TABS)('вкладки: %s', async (role, tabs) => {
  session(role);
  await openApp({ url: '/profile' });
  await screen.findByText('Выйти');

  for (const name of ['Предметы', 'Отчёты', 'Данные', 'Справка', 'Профиль']) {
    // Заголовок открытого раздела повторяет подпись вкладки.
    const shown = screen.queryAllByText(name).length - (name === 'Профиль' ? 1 : 0);
    expect([name, shown]).toEqual([name, tabs.includes(name) ? 1 : 0]);
  }
});
