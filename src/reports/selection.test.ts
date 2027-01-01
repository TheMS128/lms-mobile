import type { LmsApi } from 'lms-client';
import { describePerson, findPeople, findProblem, requestReport, type Person, type Selection } from './selection';

const person = (name: string, group: string | null = null): Person => ({ id: name, name, email: 'a@test.com', group });

const selection = (change: Partial<Selection>): Selection => ({ kind: 'students', scope: 'all', people: [], ...change });

test('поиск по частям ФИО в любом порядке', () => {
  const people = [person('Иванова Анна Сергеевна'), person('Иванов Пётр')];

  expect(findPeople(people, ' анна ИВАН ')).toEqual([people[0]]);
  expect(findPeople(people, '')).toEqual(people);
  expect(findPeople(people, 'Сидоров')).toEqual([]);
});

test('однофамильцев различает группа или адрес', () => {
  expect(describePerson(person('Иванов Пётр', 'ПРИ-123'), 'students')).toBe('Иванов Пётр · ПРИ-123');
  expect(describePerson(person('Иванов Пётр'), 'students')).toBe('Иванов Пётр · без группы');
  expect(describePerson(person('Иванов Пётр'), 'teachers')).toBe('Иванов Пётр · a@test.com');
});

test('без участников отчёт не запрашивается', () => {
  expect(findProblem(selection({}))).toBeUndefined();
  expect(findProblem(selection({ scope: 'group' }))).toBe('Выберите группу.');
  expect(findProblem(selection({ scope: 'group', groupId: 5 }))).toBeUndefined();
  expect(findProblem(selection({ scope: 'selected' }))).toBe('Выберите хотя бы одного студента.');
  expect(findProblem(selection({ scope: 'selected', people: ['1'] }))).toBeUndefined();
});

test('в запрос попадает только действующий выбор', () => {
  const api = { studentReport: jest.fn(), teacherReport: jest.fn() };
  const request = (change: Partial<Selection>) =>
    void requestReport(api as unknown as LmsApi, selection({ groupId: 5, people: ['1'], ...change }));

  request({ scope: 'all' });
  request({ scope: 'group' });
  request({ scope: 'selected' });
  request({ kind: 'teachers', scope: 'all' });
  request({ kind: 'teachers', scope: 'selected' });

  expect(api.studentReport.mock.calls).toEqual([
    [{ groupId: null, studentIds: null }],
    [{ groupId: 5, studentIds: null }],
    [{ groupId: null, studentIds: ['1'] }],
  ]);
  expect(api.teacherReport.mock.calls).toEqual([[{ teacherIds: null }], [{ teacherIds: ['1'] }]]);
});
