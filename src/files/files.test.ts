import { findSizeProblem, formatSize, sortFiles } from './files';

const MB = 1024 * 1024;
const file = (name: string, size = 1) => ({ uri: `file:///${name}`, name, size });

test('файлы делятся по расширению без учёта регистра', () => {
  const { suitable, rejected } = sortFiles([file('Отчёт.DOCX'), file('run.exe'), file('docx')], '.docx,.pdf');

  expect(suitable.map(({ name }) => name)).toEqual(['Отчёт.DOCX']);
  expect(rejected.map(({ name }) => name)).toEqual(['run.exe', 'docx']);
});

test('отправка ограничена общим размером', () => {
  expect(findSizeProblem([file('a.pdf', 60 * MB), file('b.pdf', 40 * MB)])).toBeUndefined();
  expect(findSizeProblem([file('a.pdf', 60 * MB), file('b.pdf', 40 * MB + 1)])).toContain('100,1 МБ');
});

test('размер показан в килобайтах или мегабайтах', () => {
  expect(formatSize(1536)).toBe('1,5 КБ');
  expect(formatSize(2 * MB)).toBe('2 МБ');
});
