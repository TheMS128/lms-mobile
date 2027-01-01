import { formatScore, type Gradebook } from 'lms-client';

export type Entry = Gradebook['students'][number];

export const ALL_GROUPS = 'Все группы';

/** Названия групп без повторов, по порядку. */
export const groupNames = (students: { groupName: string }[]) =>
  [...new Set(students.map(({ groupName }) => groupName))].sort((a, b) => a.localeCompare(b, 'ru'));

/** Балл, по которому ставится оценка: исправленный преподавателем важнее рассчитанного. */
export const activeScore = ({ manualScore, calculatedScore }: Entry) => manualScore ?? calculatedScore;

export const describeGrade = (entry: Entry) => `${formatScore(activeScore(entry))} б. · ${entry.grade}`;

export function describeState({ signed, passing, missingWorks }: Entry) {
  if (signed) {
    return 'утверждено';
  }
  if (!passing) {
    return 'на пересдачу';
  }
  return missingWorks.length > 0 ? 'нет обязательных работ' : 'можно утвердить';
}
