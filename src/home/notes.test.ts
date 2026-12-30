import type { SubjectCard } from 'lms-client';
import { describeSubject } from './notes';

const subject: SubjectCard = {
  id: 1,
  title: 'Сети',
  description: null,
  published: true,
  subjectType: 'STANDARD',
  assessmentType: 'EXAM',
  lectureCount: 3,
  testCount: 2,
  groupCount: null,
  grade: null,
};

test('студенту показан текущий балл, а после утверждения — итоговый с оценкой', () => {
  const grade = { score: 0, missingWorks: [], finalGrade: null };

  expect(describeSubject({ ...subject, grade })).toBe('Экзамен · лекций: 3 · тестов: 2\nТекущий балл: 0 из 100');
  expect(describeSubject({ ...subject, grade: { ...grade, score: 95.5, finalGrade: '5 (Отлично)' } })).toContain(
    'Итоговый балл: 95,5 из 100, оценка: 5 (Отлично)',
  );
});

test('преподавателю показан черновик и нет балла', () => {
  expect(describeSubject({ ...subject, published: false })).toBe('Экзамен · лекций: 3 · тестов: 2 · черновик');
});
