import { screen, waitFor } from 'expo-router/testing-library';
import type { Deadline } from 'lms-client';
import { answerAlert, openApp, press } from './app';
import { course, inDays, lab, subjectCard, version } from './data';
import { pick, shared } from './files';
import { refuse, reply, sent, session } from './server';

const SUBMISSIONS = 'POST /api/labs/5/submissions';
const MB = 1024 * 1024;

beforeEach(() => session('ROLE_STUDENT'));

test('из сроков открывается работа, из списка — предмет', async () => {
  reply<Deadline[]>('GET /api/deadlines', [
    {
      id: 5,
      kind: 'LAB',
      title: 'Запросы',
      subjectId: 1,
      subjectTitle: 'Базы данных',
      deadline: inDays(2),
      mandatory: true,
    },
  ]);
  reply('GET /api/subjects', [{ ...subjectCard, grade: { score: 40, finalGrade: null, missingWorks: [] } }]);
  reply('GET /api/subjects/1', course({ grade: { score: 40, finalGrade: null, missingWorks: ['Запросы'] } }));
  reply('GET /api/labs/5', lab());
  await openApp();

  await press(/^Базы данных/);
  expect(await screen.findByText('Текущий балл: 40 из 100')).toBeOnTheScreen();
  expect(screen.getByText('Для итоговой оценки осталось: Запросы')).toBeOnTheScreen();
  expect(screen.queryByText('Ведомость')).toBeNull();
  expect(screen.queryByText('Изменить лекцию')).toBeNull();

  await press('Открыть работу');
  expect(await screen.findByText('Напишите запросы.')).toBeOnTheScreen();
});

test('вложение лекции передаётся другому приложению', async () => {
  reply('GET /api/subjects/1', course());
  await openApp({ url: '/subject/1' });
  await press('Скачать indexes.pdf');

  await waitFor(() => expect(shared).toEqual(['indexes.pdf']));
});

test('решение уходит с выбранными файлами и появляется в списке версий', async () => {
  reply('GET /api/labs/5', lab());
  reply(SUBMISSIONS, lab({ versions: [version(1)] }));
  await openApp({ url: '/lab/5' });

  pick({ name: 'a.pdf' }, { name: 'b.docx' }, { name: 'virus.exe' });
  await press('Добавить файлы');
  expect(await screen.findByText(/такой тип не принимается: virus\.exe/)).toBeOnTheScreen();
  await press('Отправить решение');

  expect(await screen.findByText('Решение отправлено.')).toBeOnTheScreen();
  expect(screen.getByText('Версия 1')).toBeOnTheScreen();
  expect(sent(SUBMISSIONS)).toEqual([
    [
      ['files', 'a.pdf'],
      ['files', 'b.docx'],
    ],
  ]);
});

test('больше 100 МБ не отправляется', async () => {
  reply('GET /api/labs/5', lab());
  await openApp({ url: '/lab/5' });

  pick({ name: 'a.zip', size: 60 * MB }, { name: 'b.zip', size: 41 * MB });
  await press('Добавить файлы');
  await screen.findByText('b.zip');
  await press('Отправить решение');

  expect(await screen.findByText(/отправить можно не больше 100 МБ/)).toBeOnTheScreen();
  expect(sent(SUBMISSIONS)).toEqual([]);
});

test('после срока решение отправляется только с подтверждением', async () => {
  reply('GET /api/labs/5', lab({ deadline: inDays(-1) }));
  reply(SUBMISSIONS, lab({ versions: [version(1, { late: true })] }));
  await openApp({ url: '/lab/5' });
  pick({ name: 'a.pdf' });
  await press('Добавить файлы');
  await screen.findByText('a.pdf');
  await press('Отправить решение');

  expect(sent(SUBMISSIONS)).toEqual([]);
  await answerAlert('Срок сдачи истёк', 'Отправить');
  expect(await screen.findByText(/сдано с опозданием/)).toBeOnTheScreen();
});

test('оценённая работа без разрешения новых версий показывает балл, но не отправку', async () => {
  reply(
    'GET /api/labs/5',
    lab({ canSubmit: false, score: 8, versions: [version(1, { score: 8, teacherComment: 'Хорошо' })] }),
  );
  await openApp({ url: '/lab/5' });

  expect(await screen.findByText('Работа оценена, новую версию отправить нельзя.')).toBeOnTheScreen();
  expect(screen.getByText('Комментарий преподавателя: Хорошо')).toBeOnTheScreen();
  expect(screen.queryByText('Добавить файлы')).toBeNull();
});

test('если работу оценили при открытом экране, сервер отказывает, а форма исчезает', async () => {
  reply('GET /api/labs/5', lab({ versions: [version(1)] }));
  refuse(SUBMISSIONS, 409, 'Работа уже оценена, отправить новую версию нельзя.');
  await openApp({ url: '/lab/5' });
  pick({ name: 'a.pdf' });
  await press('Добавить файлы');
  await screen.findByText('a.pdf');
  reply('GET /api/labs/5', lab({ canSubmit: false, score: 8, versions: [version(1, { score: 8 })] }));
  await press('Отправить новую версию');

  expect(await screen.findByText('Работа оценена, новую версию отправить нельзя.')).toBeOnTheScreen();
  expect(sent(SUBMISSIONS)).toHaveLength(1);
  expect(screen.queryByText('Версия 2')).toBeNull();
});
