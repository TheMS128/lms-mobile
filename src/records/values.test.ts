import type { Account, SubjectRecord } from 'lms-client';
import {
  accountValues,
  changeSubjectType,
  describeAccount,
  describeRecord,
  findAccountProblem,
  groupValues,
  keepKnown,
  namedOption,
  subjectValues,
  toAccountForm,
  toGroupForm,
  toSubjectForm,
} from './values';

const account = (change: Partial<Account> = {}): Account => ({
  id: 'ab-1',
  role: 'ROLE_STUDENT',
  fullName: 'Иванова Анна',
  email: 'a@test.com',
  description: null,
  blocked: false,
  groupId: 5,
  groupName: 'ПРИ-123',
  subjects: [],
  ...change,
});

const subject: SubjectRecord = {
  id: 7,
  title: 'Сети',
  description: null,
  subjectType: 'STANDARD',
  assessmentType: 'EXAM',
  published: false,
  teachers: [{ id: 't-1', fullName: 'Громов Сергей' }],
  groups: [{ id: 5, name: 'ПРИ-123' }],
};

test('группу передаёт только студент, предметы — только преподаватель', () => {
  const values = {
    ...accountValues('ROLE_STUDENT'),
    fullName: ' Иванова Анна ',
    groupId: '5',
    subjectIds: ['10', '9'],
  };

  expect(toAccountForm(values)).toMatchObject({ fullName: 'Иванова Анна', groupId: 5, subjectIds: null });
  expect(toAccountForm({ ...values, role: 'ROLE_TEACHER' })).toMatchObject({ groupId: null, subjectIds: [9, 10] });
  expect(toAccountForm({ ...values, role: 'ROLE_DEANERY' })).toMatchObject({ groupId: null, subjectIds: null });
  expect(toAccountForm({ ...values, groupId: '' }).groupId).toBeNull();
});

test('пустой пароль не меняет прежний, а новой записи он нужен', () => {
  const values = accountValues('ROLE_STUDENT', account());

  expect(toAccountForm(values).password).toBeNull();
  expect(findAccountProblem(values, false)).toBeUndefined();
  expect(findAccountProblem(values, true)).toBe('Введите пароль.');
  expect(findAccountProblem({ ...values, email: ' ' }, false)).toBe('Введите адрес электронной почты.');
  expect(findAccountProblem({ ...values, fullName: '' }, false)).toBe('Введите ФИО.');
});

test('порядок отметок не считается изменением', () => {
  const group = groupValues({
    id: 5,
    name: 'ПРИ-123',
    students: [
      { id: 'b', fullName: 'Б', email: '' },
      { id: 'a', fullName: 'А', email: '' },
    ],
  });

  expect(toGroupForm({ ...group, studentIds: ['a', 'b'] })).toEqual(toGroupForm(group));
});

test('предмет сохраняет связи, а экзамен — только стандартную дисциплину', () => {
  const values = subjectValues(subject);

  expect(toSubjectForm(values)).toEqual({
    title: 'Сети',
    description: null,
    subjectType: 'STANDARD',
    assessmentType: 'EXAM',
    teacherIds: ['t-1'],
    groupIds: [5],
  });
  expect(changeSubjectType(values, 'PRACTICE')).toEqual({ subjectType: 'PRACTICE', assessmentType: 'DIFF_CREDIT' });
  expect(changeSubjectType({ ...values, assessmentType: 'CREDIT' }, 'PRACTICE').assessmentType).toBe('CREDIT');
  expect(changeSubjectType(values, 'STANDARD').assessmentType).toBe('EXAM');
});

test('удалённые записи выпадают из выбора', () => {
  expect(keepKnown(['5', '6'], [namedOption(5, 'ПРИ-123')])).toEqual(['5']);
});

test('строки списков', () => {
  expect(describeAccount(account())).toBe('a@test.com · ПРИ-123');
  expect(describeAccount(account({ groupName: null, blocked: true }))).toBe('a@test.com · без группы · вход закрыт');
  expect(describeAccount(account({ role: 'ROLE_TEACHER', groupName: null }))).toBe('a@test.com · предметов: 0');
  expect(describeAccount(account({ role: 'ROLE_DEANERY', groupName: null }))).toBe('a@test.com');
  expect(describeRecord(subject)).toBe('Стандартная · Экзамен · черновик\nГромов Сергей\nГруппы: ПРИ-123');
  expect(describeRecord({ ...subject, published: true, teachers: [], groups: [] })).toBe(
    'Стандартная · Экзамен\nПреподаватель не назначен',
  );
});
