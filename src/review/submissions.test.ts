import type { Submission } from 'lms-client';
import { currentScore, filterSubmissions, parseScore } from './submissions';

const submission = (id: number, versions: { score: number | null; late?: boolean }[]): Submission => ({
  id,
  studentName: `Студент ${id}`,
  groupName: null,
  draft: null,
  versions: versions.map(({ score, late = false }, index) => ({
    id: id * 10 + index,
    number: versions.length - index,
    submissionTime: '2027-01-25T15:00:00Z',
    late,
    score,
    teacherComment: null,
    files: [],
  })),
});

const waiting = submission(1, [{ score: null }]);
const late = submission(2, [{ score: null, late: true }]);
const checked = submission(3, [{ score: 0, late: true }]);
const resubmitted = submission(4, [{ score: null }, { score: 7 }]);

test('состояние решения определяет последняя версия', () => {
  const all = [waiting, late, checked, resubmitted];

  expect(filterSubmissions(all, 'unchecked')).toEqual([waiting, late, resubmitted]);
  expect(filterSubmissions(all, 'late')).toEqual([late, checked]);
  expect(filterSubmissions(all, 'checked')).toEqual([checked]);
  expect(filterSubmissions(all, 'all')).toEqual(all);
});

test('пока новую версию не проверили, действует прежняя оценка', () => {
  expect(currentScore(resubmitted)).toBe(7);
  expect(currentScore(checked)).toBe(0);
  expect(currentScore(waiting)).toBeNull();
});

test('балл принимается от нуля до максимума с одним знаком после запятой', () => {
  expect(['0', ' 40 ', '8,5', '8.5'].map((text) => parseScore(text, 40))).toEqual([0, 40, 8.5, 8.5]);
  expect(['', '-1', '40,1', '8,55', '1e1', 'пять'].map((text) => parseScore(text, 40))).toEqual(
    Array(6).fill(undefined),
  );
});
