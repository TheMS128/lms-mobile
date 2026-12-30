import { isOverdue } from './overdue';

test('срок истекает после указанного времени', () => {
  const deadline = '2027-01-25T15:00:00Z';
  const time = Date.parse(deadline);

  expect(isOverdue(deadline, time)).toBe(false);
  expect(isOverdue(deadline, time + 1000)).toBe(true);
  expect(isOverdue(null, time)).toBe(false);
});
