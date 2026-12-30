import { emptyQuestion, type QuestionForm } from 'lms-client';
import { parseWhole } from '@/course/numbers';

export type QuestionType = QuestionForm['type'];

export const QUESTION_TYPES: Record<QuestionType, string> = {
  SINGLE: 'Один правильный ответ',
  MULTIPLE: 'Несколько правильных ответов',
  TRUE_FALSE: 'Верно или неверно',
  SHORT_ANSWER: 'Короткий ответ',
  NUMERIC: 'Числовой ответ',
  MATCHING: 'Соответствие',
  ORDERING: 'Порядок',
  GAP_FILL: 'Пропуски в тексте',
  OPEN: 'Открытый вопрос',
};

const MAX_POINTS = 100;

/** Вопрос в том виде, в каком его вводит преподаватель. */
export type QuestionValues = Omit<QuestionForm, 'points'> & { points: string };

/** Пустые строки списков, чтобы их было куда вводить и после смены вида вопроса. */
const EMPTY_PAIRS: QuestionForm['pairs'] = [
  { left: '', right: '' },
  { left: '', right: '' },
];

export const initialQuestion = (question: QuestionForm = emptyQuestion): QuestionValues => ({
  ...question,
  points: String(question.points),
  options: question.options.length > 0 ? question.options : emptyQuestion.options,
  pairs: question.pairs.length > 0 ? question.pairs : EMPTY_PAIRS,
});

/** Меняет вид вопроса. У вопроса с одним ответом верным остаётся первый из отмеченных. */
export function changeType(values: QuestionValues, type: QuestionType): QuestionValues {
  if (type !== 'SINGLE') {
    return { ...values, type };
  }
  const first = values.options.findIndex(({ correct }) => correct);
  return { ...values, type, options: values.options.map((option, index) => ({ ...option, correct: index === first })) };
}

/** Отмечает вариант: в вопросе с одним ответом отметка переходит, иначе ставится или снимается. */
export function markOption({ type, options }: QuestionValues, marked: number) {
  return options.map((option, index) => {
    const own = index === marked;
    return { ...option, correct: type === 'SINGLE' ? own : own !== option.correct };
  });
}

/** Почему форму нельзя отправить. Ответы проверяет сервер: он знает правила каждого вида. */
export function findQuestionProblem({ text, points }: QuestionValues) {
  if (!text?.trim()) {
    return 'Введите текст вопроса.';
  }
  return parseWhole(points, MAX_POINTS) === undefined
    ? `Баллы — целое число от 1 до ${MAX_POINTS}.`
    : undefined;
}

export const toQuestionForm = (values: QuestionValues): QuestionForm => ({
  ...values,
  text: values.text?.trim() ?? null,
  points: Number(values.points),
});
