import type { LabSettings } from 'lms-client';
import { findLabProblem, initialValues, toLabForm } from './labValues';

const values = { ...initialValues(), title: 'Индексы' };

test('форма новой работы требует только название', () => {
  expect(findLabProblem(initialValues(), 0)).toContain('название');
  expect(findLabProblem({ ...values, title: '  ' }, 0)).toContain('название');
  expect(findLabProblem(values, 0)).toBeUndefined();
});

test('балл — целое число от 1 до 1000', () => {
  for (const maxScore of ['', '0', '1001', '12,5', '-5', 'сто']) {
    expect(findLabProblem({ ...values, maxScore }, 0)).toContain('от 1 до 1000');
  }
  for (const maxScore of ['1', ' 40 ', '1000']) {
    expect(findLabProblem({ ...values, maxScore }, 0)).toBeUndefined();
  }
});

test('студентам нельзя показать пустую работу', () => {
  const published = { ...values, published: true };

  expect(findLabProblem(published, 0)).toContain('описание');
  expect(findLabProblem({ ...published, description: ' ' }, 0)).toContain('описание');
  expect(findLabProblem({ ...published, description: 'Задание' }, 0)).toBeUndefined();
  expect(findLabProblem(published, 1)).toBeUndefined();
});

test('сохранённая работа возвращается на сервер без изменений', () => {
  const lab: LabSettings = {
    id: 2,
    subjectId: 7,
    sectionId: 3,
    title: 'Нормализация',
    description: null,
    deadline: '2027-01-15T15:00:00Z',
    maxScore: 40,
    mandatory: false,
    allowChangesAfterGrading: false,
    published: true,
    files: [{ id: 1, name: 'a.pdf' }],
  };
  const { id: _, subjectId, files, ...form } = lab;

  expect(toLabForm(initialValues(lab), [1])).toEqual({ ...form, removedFileIds: [1] });
});
