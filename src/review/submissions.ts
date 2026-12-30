import type { Submission } from 'lms-client';

export const FILTERS = {
  unchecked: 'Не проверено',
  late: 'Сдано с опозданием',
  checked: 'Проверено',
  all: 'Все',
};

export type Filter = keyof typeof FILTERS;

/** Состояние решения определяет последняя версия. Опоздание с проверкой не связано, поэтому фильтры пересекаются. */
export function filterSubmissions(submissions: Submission[], filter: Filter) {
  return submissions.filter(({ versions: [latest] }) => {
    const checked = latest !== undefined && latest.score !== null;
    switch (filter) {
      case 'unchecked':
        return !checked;
      case 'late':
        return latest?.late;
      case 'checked':
        return checked;
      case 'all':
        return true;
    }
  });
}

/** Действующая оценка: у последней проверенной версии. */
export const currentScore = ({ versions }: Submission) => versions.find(({ score }) => score !== null)?.score ?? null;

/** Балл из поля ввода. Дробная часть — через запятую или точку, один знак, как в веб-версии. */
export function parseScore(text: string, maxScore: number) {
  const trimmed = text.trim();
  const score = Number(trimmed.replace(',', '.'));
  return /^\d+([.,]\d)?$/.test(trimmed) && score <= maxScore ? score : undefined;
}
