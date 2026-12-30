import type { StudentStatistics } from 'lms-client';

export type TestScores = StudentStatistics['attempts'][number];

/** Размер столбца или полосы: доля в процентах, от 0 до 100. */
export function percent(part: number, total: number): `${number}%` {
  return `${total > 0 ? Math.min(Math.max(part / total, 0), 1) * 100 : 0}%`;
}

/** Верх графика. Вопросы теста могли измениться, поэтому прошлый балл бывает больше нынешнего максимума. */
export function chartTop({ maxScore, scores }: TestScores) {
  return Math.max(maxScore, ...scores.map(({ score }) => score));
}
