import { findByWords } from './search';

test('поиск по частям слов в любом порядке', () => {
  const people = ['Иванова Анна Сергеевна', 'Иванов Пётр'];
  const find = (search: string) => findByWords(people, search, (name) => name);

  expect(find(' анна ИВАН ')).toEqual([people[0]]);
  expect(find('')).toEqual(people);
  expect(find('Сидоров')).toEqual([]);
});
