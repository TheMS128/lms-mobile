import { cleanup, screen, waitFor } from 'expo-router/testing-library';
import { answerAlert, openApp, press, type } from './app';
import { attempt, inDays, result, test as testPage } from './data';
import { storage } from './files';
import { refuse, reply, sent, session, setOnline } from './server';

const ANSWERS = 'PATCH /api/attempts/70/answers';
const RESULT = 'POST /api/attempts/70/result';

const answer = (answerId: number, change: object) => ({
  answerId,
  selectedOptionIds: [],
  pairs: {},
  gaps: [],
  text: null,
  ...change,
});

beforeEach(() => {
  session('ROLE_STUDENT');
  reply('GET /api/tests/7/attempt', attempt());
  reply('GET /api/attempts/70/result', result);
  reply(ANSWERS, undefined, 204);
  reply(RESULT, result);
});

test('тест начинается, предупреждает о пропущенном вопросе и показывает балл', async () => {
  reply('GET /api/tests/7', testPage({ maxAttempts: 3, attemptsUsed: 1 }));
  reply('POST /api/tests/7/attempt', undefined, 204);
  await openApp({ url: '/test/7' });
  expect(await screen.findByText('Осталось попыток: 2 из 3')).toBeOnTheScreen();
  await press('Начать тест');

  await press('Вторая', 'radio');
  await press('Завершить тест');
  await answerAlert('Завершить тест?', 'Завершить');

  expect(await screen.findByText('1,5 б.')).toBeOnTheScreen();
  expect(sent(RESULT)).toEqual([{ answers: [answer(1, { selectedOptionIds: ['b'] }), answer(2, {})] }]);
});

test('без попыток и после срока тест начать нельзя', async () => {
  reply('GET /api/tests/7', testPage({ canTake: false, deadline: inDays(-1) }));
  await openApp({ url: '/test/7' });

  expect(await screen.findByText(/попытки исчерпаны или срок сдачи истёк/)).toBeOnTheScreen();
  expect(screen.queryByText('Начать тест')).toBeNull();
});

test('ответ без связи хранится на телефоне и отправляется после нового запуска', async () => {
  await openApp({ url: '/test/7/attempt' });
  await screen.findByText('1. Вопрос 1');
  setOnline(false);
  await type('Ваш ответ', 'BCNF');
  expect(await screen.findByText('Нет связи. Ответы сохранены на телефоне.')).toBeOnTheScreen();
  await cleanup();
  expect(storage.size).toBe(1);

  setOnline(true);
  await openApp({ url: '/test/7/attempt' });
  expect(await screen.findByDisplayValue('BCNF')).toBeOnTheScreen();
  await waitFor(() => expect(sent(ANSWERS)).toContainEqual({ answers: [answer(2, { text: 'BCNF' })] }));
  await waitFor(() => expect(storage.size).toBe(0));
});

test('когда время вышло, ответы уходят сами', async () => {
  reply('GET /api/tests/7/attempt', attempt({ secondsLeft: 2 }));
  await openApp({ url: '/test/7/attempt' });
  await press('Первая', 'radio');

  expect(await screen.findByText('1,5 б.')).toBeOnTheScreen();
  expect(sent(RESULT)).toEqual([{ answers: [answer(1, { selectedOptionIds: ['a'] }), answer(2, {})] }]);
});

test('попытка, завершённая в другом клиенте, открывает результат', async () => {
  await openApp({ url: '/test/7/attempt' });
  await screen.findByText('1. Вопрос 1');
  refuse(ANSWERS, 409);
  await press('Первая', 'radio');

  expect(await screen.findByText('1,5 б.')).toBeOnTheScreen();
});

test('преподавателю время не показывается', async () => {
  session('ROLE_TEACHER');
  reply('GET /api/tests/7/attempt', attempt({ secondsLeft: 600 }));
  await openApp({ url: '/test/7/attempt' });
  await screen.findByText('1. Вопрос 1');

  await waitFor(() => expect(screen.queryByText(/^Осталось/)).toBeNull());
});
