import { ASSESSMENT_TYPES, formatDateTime, formatScore, type Deadline, type SubjectCard } from 'lms-client';

const KINDS: Record<Deadline['kind'], string> = { TEST: 'Тест', LAB: 'Практическая работа' };

export function describeDeadline({ kind, subjectTitle, deadline }: Deadline) {
  return `${KINDS[kind]} · ${subjectTitle}\nСрок: ${formatDateTime(deadline)}`;
}

/** Балл приходит только студенту, черновики видят только преподаватель и администратор. */
export function describeSubject({ assessmentType, lectureCount, testCount, published, grade }: SubjectCard) {
  const about = [
    ASSESSMENT_TYPES[assessmentType],
    `лекций: ${lectureCount}`,
    `тестов: ${testCount}`,
    !published && 'черновик',
  ];
  return [about.filter(Boolean).join(' · '), grade && describeGrade(grade)].filter(Boolean).join('\n');
}

function describeGrade({ score, finalGrade }: NonNullable<SubjectCard['grade']>) {
  return finalGrade
    ? `Итоговый балл: ${formatScore(score)} из 100, оценка: ${finalGrade}`
    : `Текущий балл: ${formatScore(score)} из 100`;
}
