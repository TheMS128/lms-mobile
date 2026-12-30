import type { LabForm, LabSettings } from 'lms-client';

const MAX_SCORE = 1000;

/** Поля формы в том виде, в каком их вводит преподаватель. */
export type LabValues = Omit<LabForm, 'title' | 'description' | 'maxScore' | 'removedFileIds'> & {
  title: string;
  description: string;
  maxScore: string;
};

export const initialValues = (lab?: LabSettings): LabValues => ({
  title: lab?.title ?? '',
  description: lab?.description ?? '',
  sectionId: lab?.sectionId ?? null,
  deadline: lab?.deadline ?? null,
  maxScore: String(lab?.maxScore ?? 100),
  mandatory: lab?.mandatory ?? true,
  allowChangesAfterGrading: lab?.allowChangesAfterGrading ?? true,
  published: lab?.published ?? false,
});

/**
 * Почему форму нельзя отправить.
 *
 * @param fileCount сколько методических материалов останется у работы
 */
export function findLabProblem({ title, description, maxScore, published }: LabValues, fileCount: number) {
  if (!title.trim()) {
    return 'Введите название работы.';
  }
  const score = maxScore.trim();
  if (!/^\d+$/.test(score) || Number(score) < 1 || Number(score) > MAX_SCORE) {
    return `Наибольший балл — целое число от 1 до ${MAX_SCORE}.`;
  }
  if (published && !description.trim() && fileCount === 0) {
    return 'Чтобы показать работу студентам, добавьте описание или методические материалы.';
  }
  return undefined;
}

export const toLabForm = (values: LabValues, removedFileIds: number[]): LabForm => ({
  ...values,
  title: values.title.trim(),
  description: values.description.trim() || null,
  maxScore: Number(values.maxScore),
  removedFileIds,
});
