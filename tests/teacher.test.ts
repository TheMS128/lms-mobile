import { screen, waitFor } from 'expo-router/testing-library';
import type { Lecture, TestSettings } from 'lms-client';
import { answerAlert, openApp, press, type } from './app';
import { access, course, gradebook, labReview, version } from './data';
import { pick } from './files';
import { refuse, reply, sent, session } from './server';

beforeEach(() => {
  session('ROLE_TEACHER');
  reply('GET /api/subjects', []);
  reply('GET /api/subjects/1', course());
});

test('преподаватель видит скрытые материалы и управление предметом', async () => {
  await openApp({ url: '/subject/1' });

  expect(await screen.findByText('Запросы (скрыто)')).toBeOnTheScreen();
  for (const name of ['Ведомость', 'Публикация и группы', 'Изменить лекцию', 'Проверить решения']) {
    expect(screen.getByText(name)).toBeOnTheScreen();
  }
});

test('лекция без файла не сохраняется, с файлом уходит на сервер', async () => {
  const route = 'POST /api/subjects/1/lectures';
  reply<Lecture>(route, { id: 4, title: 'Ключи', subjectId: 1, sectionId: 1, published: true, files: [] }, 201);
  await openApp({ url: '/lecture/new?subjectId=1' });

  await type('Название', ' Ключи ');
  await press('Показывать студентам', 'checkbox');
  await press('Создать лекцию');
  expect(await screen.findByText('Добавьте хотя бы один файл.')).toBeOnTheScreen();

  pick({ name: 'keys.pdf' });
  await press('Добавить файлы');
  await screen.findByText('keys.pdf');
  await press('Создать лекцию');
  expect(await screen.findByText('Выйти')).toBeOnTheScreen();
  expect(sent(route)[0]).toEqual(
    expect.arrayContaining([
      ['title', 'Ключи'],
      ['published', 'true'],
      ['files', 'keys.pdf'],
    ]),
  );
});

test('тест с попытками не удаляется, причина показана', async () => {
  reply<TestSettings>('GET /api/tests/7/settings', {
    id: 7,
    title: 'Нормальные формы',
    subjectId: 1,
    sectionId: 1,
    published: false,
    mandatory: true,
    deadline: null,
    timeLimitMinutes: null,
    maxAttempts: null,
    problems: [],
    questions: [],
  });
  refuse('DELETE /api/tests/7', 409, 'Тест уже проходили, его можно скрыть.');
  await openApp({ url: '/test/7/edit?subjectId=1' });
  await press('Удалить тест');

  expect(sent('DELETE /api/tests/7')).toHaveLength(0);
  await answerAlert('Удалить тест?', 'Удалить');
  expect(await screen.findByText(/Тест уже проходили, его можно скрыть\./)).toBeOnTheScreen();
});

test('неготовый предмет не публикуется, причины перечислены', async () => {
  reply('GET /api/subjects/1/access', access({ problems: ['Добавьте лекцию'] }));
  await openApp({ url: '/subject-access/1' });

  expect(await screen.findByText(/Добавьте лекцию/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Опубликовать предмет' })).toBeDisabled();
});

test('предмет публикуется сразу, а скрывается после подтверждения', async () => {
  const route = 'PUT /api/subjects/1/status';
  reply('GET /api/subjects/1/access', access());
  reply(route, access({ published: true }));
  await openApp({ url: '/subject-access/1' });
  reply('GET /api/subjects/1/access', access({ published: true }));
  await press('Опубликовать предмет');
  await press('Скрыть предмет');
  expect(sent(route)).toEqual([{ published: true }]);

  reply(route, access());
  reply('GET /api/subjects/1/access', access());
  await answerAlert('Скрыть предмет?', 'Скрыть');
  expect(await screen.findByText('Предмет скрыт от студентов')).toBeOnTheScreen();
  expect(sent(route)).toEqual([{ published: true }, { published: false }]);
});

test('группы предмета сохраняются списком', async () => {
  const route = 'PUT /api/subjects/1/groups';
  reply('GET /api/subjects/1/access', access());
  reply(
    route,
    access({
      groups: [
        { id: 1, name: 'ПРИ-123', enrolled: false },
        { id: 2, name: 'ПРИ-223', enrolled: true },
      ],
    }),
  );
  await openApp({ url: '/subject-access/1' });
  await press('ПРИ-123', 'checkbox');
  await press('ПРИ-223', 'checkbox');
  await press('Сохранить группы');

  await waitFor(() => expect(sent(route)).toEqual([{ groupIds: [2] }]));
});

test('балл выше наибольшего не отправляется, верный сохраняется с комментарием', async () => {
  const route = 'PUT /api/lab-versions/1/grade';
  reply('GET /api/labs/5/review', labReview(version(1)));
  reply(route, labReview(version(1, { score: 8.5, teacherComment: 'Хорошо' })));
  await openApp({ url: '/review/5/50' });

  await type('Балл, от 0 до 10', '11');
  await press('Поставить оценку');
  expect(await screen.findByText(/Введите балл от 0 до 10/)).toBeOnTheScreen();
  expect(sent(route)).toEqual([]);

  await type('Балл, от 0 до 10', '8,5');
  await type('Комментарий для студента', 'Хорошо');
  await press('Поставить оценку');
  await waitFor(() => expect(sent(route)).toEqual([{ score: 8.5, comment: 'Хорошо', fromDraft: false }]));
});

test('балл в ведомости меняется только с причиной', async () => {
  const route = 'PUT /api/subjects/1/gradebook/s-1/score';
  reply('GET /api/subjects/1/gradebook', gradebook());
  reply(route, gradebook({ manualScore: 80, comment: 'Доклад' }));
  await openApp({ url: '/gradebook/1/s-1' });

  await type('Итоговый балл, от 0 до 100', '80');
  await press('Сохранить балл');
  expect(await screen.findByText('Укажите причину изменения балла.')).toBeOnTheScreen();
  expect(sent(route)).toEqual([]);

  await type('Причина изменения', 'Доклад');
  await press('Сохранить балл');
  expect(await screen.findByText('Балл изменён.')).toBeOnTheScreen();
  expect(sent(route)).toEqual([{ score: 80, comment: 'Доклад' }]);
});

test('оценка утверждается после подтверждения, затем её нельзя изменить', async () => {
  const route = 'POST /api/subjects/1/gradebook/s-1/signature';
  reply('GET /api/subjects/1/gradebook', gradebook());
  reply(route, gradebook({ signed: true }));
  await openApp({ url: '/gradebook/1/s-1' });
  await press('Утвердить оценку');
  expect(sent(route)).toHaveLength(0);

  await answerAlert('Утвердить оценку?', 'Утвердить');
  expect(await screen.findByText('Оценка утверждена.')).toBeOnTheScreen();
  expect(screen.queryByText('Сохранить балл')).toBeNull();
});
