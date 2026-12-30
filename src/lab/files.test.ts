import { findProblem, formatSize, isOverdue, sortFiles } from './files';

const MB = 1024 * 1024;
const file = (name: string, size = 1) => ({ uri: `file:///${name}`, name, size });

test('файлы делятся по расширению без учёта регистра', () => {
  const { suitable, rejected } = sortFiles([file('Отчёт.DOCX'), file('run.exe'), file('docx')], '.docx,.pdf');

  expect(suitable.map(({ name }) => name)).toEqual(['Отчёт.DOCX']);
  expect(rejected.map(({ name }) => name)).toEqual(['run.exe', 'docx']);
});

test('отправка ограничена общим размером', () => {
  expect(findProblem([])).toBe('Добавьте хотя бы один файл.');
  expect(findProblem([file('a.pdf', 60 * MB), file('b.pdf', 40 * MB)])).toBeUndefined();
  expect(findProblem([file('a.pdf', 60 * MB), file('b.pdf', 40 * MB + 1)])).toContain('100,1 МБ');
});

test('размер показан в килобайтах или мегабайтах', () => {
  expect(formatSize(1536)).toBe('1,5 КБ');
  expect(formatSize(2 * MB)).toBe('2 МБ');
});

test('срок истекает после указанного времени', () => {
  const deadline = '2027-01-25T18:00:00';

  expect(isOverdue(deadline, new Date('2027-01-25T18:00:00'))).toBe(false);
  expect(isOverdue(deadline, new Date('2027-01-25T18:00:01'))).toBe(true);
  expect(isOverdue(null)).toBe(false);
});
