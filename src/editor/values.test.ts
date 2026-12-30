import type { QuestionForm, TestSettings } from 'lms-client';
import { changeType, findQuestionProblem, initialQuestion, markOption, toQuestionForm } from './questionValues';
import { findTestProblem, initialValues, toTestForm } from './testValues';

const option = (text: string, correct: boolean) => ({ text, correct });

test('пустые пределы теста означают «без ограничения»', () => {
  const values = { ...initialValues(), title: ' Протоколы ' };

  expect(findTestProblem(values)).toBeUndefined();
  expect(toTestForm(values)).toMatchObject({ title: 'Протоколы', timeLimitMinutes: null, maxAttempts: null });
  expect(toTestForm({ ...values, timeLimitMinutes: '20', maxAttempts: ' 2 ' })).toMatchObject({
    timeLimitMinutes: 20,
    maxAttempts: 2,
  });
});

test('ошибки в настройках теста объяснены', () => {
  const values = { ...initialValues(), title: 'Протоколы' };

  expect(findTestProblem(initialValues())).toContain('название');
  expect(findTestProblem({ ...values, timeLimitMinutes: '0' })).toContain('Время');
  expect(findTestProblem({ ...values, maxAttempts: '1,5' })).toContain('попыток');
});

test('сохранённый тест возвращается на сервер без изменений', () => {
  const form = {
    title: 'Протоколы',
    sectionId: 3,
    deadline: '2027-01-20T20:59:00Z',
    timeLimitMinutes: 20,
    maxAttempts: null,
    mandatory: false,
    published: true,
  };
  const test: TestSettings = { ...form, id: 1, subjectId: 7, problems: [], questions: [] };

  expect(toTestForm(initialValues(test))).toEqual(form);
});

test('верный ответ один или несколько в зависимости от вида', () => {
  const values = { ...initialQuestion(), options: [option('а', true), option('б', false)] };

  expect(markOption(values, 1).map(({ correct }) => correct)).toEqual([false, true]);
  const multiple = changeType(values, 'MULTIPLE');
  expect(markOption(multiple, 1).map(({ correct }) => correct)).toEqual([true, true]);
  expect(markOption(multiple, 0).map(({ correct }) => correct)).toEqual([false, false]);
});

test('при переходе к одному ответу остаётся первый отмеченный', () => {
  const multiple: QuestionForm = {
    ...toQuestionForm(initialQuestion()),
    type: 'MULTIPLE',
    options: [option('а', false), option('б', true), option('в', true)],
  };

  const { type, options } = changeType(initialQuestion(multiple), 'SINGLE');

  expect(type).toBe('SINGLE');
  expect(options.map(({ correct }) => correct)).toEqual([false, true, false]);
});

test('вопросу нужны текст и баллы от 1 до 100', () => {
  const values = { ...initialQuestion(), text: 'Порт HTTP?' };

  expect(findQuestionProblem({ ...values, text: ' ' })).toContain('текст');
  expect(findQuestionProblem({ ...values, points: '101' })).toContain('от 1 до 100');
  expect(findQuestionProblem(values)).toBeUndefined();
  expect(toQuestionForm({ ...values, points: '5' })).toMatchObject({ text: 'Порт HTTP?', points: 5 });
});
