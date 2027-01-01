import { findGroups, hasChanges, markedIds } from './groupMarks';

const groups = [
  { id: 1, name: 'ПРИ-123', enrolled: true },
  { id: 2, name: 'ПРИ-124', enrolled: false },
  { id: 3, name: 'ИСТ-123', enrolled: true },
];

test('на сервер уходит полный список групп, а не только изменённые', () => {
  expect(markedIds(groups, {})).toEqual([1, 3]);
  expect(markedIds(groups, { 1: false, 2: true })).toEqual([2, 3]);
});

test('снятая и возвращённая отметка не считается изменением', () => {
  expect(hasChanges(groups, {})).toBe(false);
  expect(hasChanges(groups, { 2: true })).toBe(true);
  expect(hasChanges(groups, { 1: true, 2: false })).toBe(false);
});

test('группа находится по части названия без учёта регистра', () => {
  expect(findGroups(groups, ' при ').map(({ id }) => id)).toEqual([1, 2]);
  expect(findGroups(groups, '')).toHaveLength(3);
  expect(findGroups(groups, 'абв')).toEqual([]);
});
