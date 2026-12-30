import type { TestForm, TestSettings } from 'lms-client';
import { parseWhole } from '@/course/numbers';

const MAX_LIMIT = 10_000;

/** Настройки теста в том виде, в каком их вводит преподаватель. Пустой предел — без ограничения. */
export type TestValues = Omit<TestForm, 'title' | 'timeLimitMinutes' | 'maxAttempts'> & {
  title: string;
  timeLimitMinutes: string;
  maxAttempts: string;
};

export const initialValues = (test?: TestSettings): TestValues => ({
  title: test?.title ?? '',
  sectionId: test?.sectionId ?? null,
  deadline: test?.deadline ?? null,
  timeLimitMinutes: String(test?.timeLimitMinutes ?? ''),
  maxAttempts: String(test?.maxAttempts ?? ''),
  mandatory: test?.mandatory ?? true,
  published: test?.published ?? false,
});

const isLimit = (text: string) => !text.trim() || parseWhole(text, MAX_LIMIT) !== undefined;

/** Почему форму нельзя отправить. Готовность к публикации проверяет сервер. */
export function findTestProblem({ title, timeLimitMinutes, maxAttempts }: TestValues) {
  if (!title.trim()) {
    return 'Введите название теста.';
  }
  if (!isLimit(timeLimitMinutes)) {
    return `Время — целое число минут от 1 до ${MAX_LIMIT}. Без ограничения оставьте поле пустым.`;
  }
  if (!isLimit(maxAttempts)) {
    return `Число попыток — целое число от 1 до ${MAX_LIMIT}. Без ограничения оставьте поле пустым.`;
  }
  return undefined;
}

export const toTestForm = (values: TestValues): TestForm => ({
  ...values,
  title: values.title.trim(),
  timeLimitMinutes: parseWhole(values.timeLimitMinutes, MAX_LIMIT) ?? null,
  maxAttempts: parseWhole(values.maxAttempts, MAX_LIMIT) ?? null,
});
