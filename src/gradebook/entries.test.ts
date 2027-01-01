import { activeScore, describeGrade, describeState, groupNames, type Entry } from './entries';

const entry: Entry = {
  studentId: 'ab-1',
  studentName: 'Яковлев Ян',
  groupName: 'ПРИ-123',
  calculatedScore: 50,
  manualScore: null,
  comment: null,
  grade: '2 (Неудовл.)',
  passing: false,
  missingWorks: [],
  signed: false,
};

test('исправленный балл важнее рассчитанного, даже если это ноль', () => {
  expect(activeScore(entry)).toBe(50);
  expect(activeScore({ ...entry, manualScore: 0 })).toBe(0);
  expect(describeGrade({ ...entry, manualScore: 75.5, grade: '4 (Хорошо)' })).toBe('75,5 б. · 4 (Хорошо)');
});

test('состояние объясняет, можно ли утвердить оценку', () => {
  const passing = { ...entry, passing: true };

  expect(describeState(entry)).toBe('на пересдачу');
  expect(describeState({ ...passing, missingWorks: ['Индексы'] })).toBe('нет обязательных работ');
  expect(describeState(passing)).toBe('можно утвердить');
  expect(describeState({ ...passing, signed: true })).toBe('утверждено');
});

test('группы без повторов и по порядку', () => {
  const groups = ['ПРИ-124', 'ИСТ-123', 'ПРИ-124'].map((groupName) => ({ groupName }));

  expect(groupNames(groups)).toEqual(['ИСТ-123', 'ПРИ-124']);
});
