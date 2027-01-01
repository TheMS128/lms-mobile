import { screen, waitFor } from 'expo-router/testing-library';
import type { ReportOptions } from 'lms-client';
import { openApp, press } from './app';
import { shared } from './files';
import { refuse, reply, sent, session } from './server';

const STUDENTS = 'POST /api/reports/students';
const TEACHERS = 'POST /api/reports/teachers';

beforeEach(() => {
  session('ROLE_DEANERY');
  reply<ReportOptions>('GET /api/reports/options', {
    groups: [{ id: 1, name: 'ПРИ-123' }],
    students: [{ id: 's-1', name: 'Петров Пётр', email: 'petrov@test.com', group: 'ПРИ-123' }],
    teachers: [{ id: 't-1', name: 'Громов Сергей', email: 'gromov@test.com', group: null }],
  });
  reply(STUDENTS, new ArrayBuffer(8));
  reply(TEACHERS, new ArrayBuffer(8));
});

test('отчёт по выбранным студентам передаётся другому приложению', async () => {
  await openApp();
  await press('Выбранные студенты', 'radio');
  await press('Сформировать отчёт');
  await waitFor(() => expect(screen.getByText(/^(Выберите|Отметьте)/)).toBeOnTheScreen());
  expect(sent(STUDENTS)).toEqual([]);

  await press('Петров Пётр · ПРИ-123', 'checkbox');
  await press('Сформировать отчёт');
  expect(await screen.findByText(/^Отчёт сформирован/)).toBeOnTheScreen();
  expect(sent(STUDENTS)).toEqual([{ groupId: null, studentIds: ['s-1'] }]);
  expect(shared).toHaveLength(1);
});

test('отчёт о преподавателях: отказ сервера показан', async () => {
  refuse(TEACHERS, 500);
  await openApp();
  await press('Активность преподавателей', 'radio');
  await press('Сформировать отчёт');

  expect(await screen.findByText(/^Отчёт не получен\./)).toBeOnTheScreen();
  expect(sent(TEACHERS)).toEqual([{ teacherIds: null }]);
  expect(shared).toEqual([]);
});
