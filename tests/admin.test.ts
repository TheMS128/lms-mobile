import { screen, waitFor } from 'expo-router/testing-library';
import type { Group, GroupCard, SubjectRecord } from 'lms-client';
import { answerAlert, openApp, press, type } from './app';
import { account } from './data';
import { refuse, reply, sent, session } from './server';

const student = account();
const subject: SubjectRecord = {
  id: 1,
  title: 'Базы данных',
  description: null,
  subjectType: 'STANDARD',
  assessmentType: 'EXAM',
  published: false,
  teachers: [],
  groups: [],
};

beforeEach(() => {
  session('ROLE_ADMIN');
  reply('GET /api/admin/users', [student]);
  reply('GET /api/admin/users/s-1', student);
  reply<GroupCard[]>('GET /api/admin/groups', [{ id: 1, name: 'ПРИ-123', studentCount: 1 }]);
  reply('GET /api/admin/subjects', [subject]);
  reply('GET /api/admin/subjects/1', subject);
});

test('список ищет по ФИО и почте и открывает запись', async () => {
  await openApp({ url: '/records' });
  await type('Найти по ФИО или почте', 'никто');
  expect(await screen.findByText('Ничего не найдено.')).toBeOnTheScreen();

  await type('Найти по ФИО или почте', 'PETROV@');
  await press(/^Петров Пётр/);
  expect(await screen.findByDisplayValue('petrov@test.com')).toBeOnTheScreen();
});

test('новому студенту нужен пароль, группа выбирается из списка', async () => {
  const route = 'POST /api/admin/users';
  reply(route, student, 201);
  await openApp({ url: '/account/new?role=ROLE_STUDENT' });
  await type('ФИО', 'Петров Пётр');
  await type('Электронная почта', 'petrov@test.com');
  await press('Создать учётную запись');
  expect(await screen.findByText('Введите пароль.')).toBeOnTheScreen();

  await type('Пароль', 'secret-12');
  await press('Учебная группа: Без группы');
  await press('ПРИ-123', 'radio');
  await press('Создать учётную запись');
  await waitFor(() =>
    expect(sent(route)).toEqual([
      {
        role: 'ROLE_STUDENT',
        fullName: 'Петров Пётр',
        email: 'petrov@test.com',
        password: 'secret-12',
        description: null,
        groupId: 1,
        subjectIds: null,
      },
    ]),
  );
});

test('при изменении записи пустой пароль не отправляется, отказ сервера показан', async () => {
  const route = 'PUT /api/admin/users/s-1';
  refuse(route, 409, 'Адрес почты уже занят.');
  await openApp({ url: '/account/s-1' });
  await type('Электронная почта', 'busy@test.com');
  await press('Сохранить');

  expect(await screen.findByText('Учётная запись не сохранена. Адрес почты уже занят.')).toBeOnTheScreen();
  expect(sent(route)).toEqual([expect.objectContaining({ email: 'busy@test.com', password: null })]);
});

test('вход закрывается после подтверждения', async () => {
  const route = 'PUT /api/admin/users/s-1/blocked';
  reply(route, { ...student, blocked: true });
  await openApp({ url: '/account/s-1' });
  await press('Закрыть вход');
  expect(sent(route)).toEqual([]);

  await answerAlert('Закрыть вход?', 'Закрыть вход');
  expect(await screen.findByText('Вход закрыт.')).toBeOnTheScreen();
  expect(sent(route)).toEqual([{ blocked: true }]);
});

test('пользователь с результатами не удаляется, причина показана', async () => {
  refuse('DELETE /api/admin/users/s-1', 409, 'Удалить пользователя нельзя: есть его работы.');
  await openApp({ url: '/account/s-1' });
  await press('Удалить учётную запись');
  await answerAlert('Удалить учётную запись?', 'Удалить');

  expect(await screen.findByText(/Удалить пользователя нельзя: есть его работы\./)).toBeOnTheScreen();
});

test('группа создаётся с отмеченными студентами', async () => {
  const route = 'POST /api/admin/groups';
  reply<Group>(route, { id: 2, name: 'ПРИ-223', students: [] }, 201);
  await openApp({ url: '/group/new' });
  await type('Название', 'ПРИ-223');
  await press('Петров Пётр · ПРИ-123', 'checkbox');
  expect(await screen.findByText('Состав: 1')).toBeOnTheScreen();
  await press('Создать группу');

  await waitFor(() => expect(sent(route)).toEqual([{ name: 'ПРИ-223', studentIds: ['s-1'] }]));
});

test('практика не сохраняется с экзаменом', async () => {
  const route = 'PUT /api/admin/subjects/1';
  reply(route, subject);
  await openApp({ url: '/subject-record/1' });
  await press('Тип дисциплины: Стандартная');
  await press('Практика', 'radio');
  await press('Сохранить');

  await waitFor(() =>
    expect(sent(route)).toEqual([expect.objectContaining({ subjectType: 'PRACTICE', assessmentType: 'DIFF_CREDIT' })]),
  );
});
