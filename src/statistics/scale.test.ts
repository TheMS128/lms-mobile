import { chartTop, percent } from './scale';

test('доля не выходит за границы и не ломается без заданий', () => {
  expect(percent(1, 4)).toBe('25%');
  expect(percent(120, 100)).toBe('100%');
  expect(percent(0, 0)).toBe('0%');
});

test('верх графика вмещает балл, полученный до изменения вопросов', () => {
  const test = (maxScore: number, ...scores: number[]) => ({
    testId: 1,
    title: 'Тест',
    maxScore,
    scores: scores.map((score) => ({ score, finishedAt: '2026-12-30T15:00:00Z' })),
  });

  expect(chartTop(test(10, 4, 8))).toBe(10);
  expect(chartTop(test(10, 4, 15))).toBe(15);
});
