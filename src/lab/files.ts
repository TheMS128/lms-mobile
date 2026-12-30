import type { LocalFile } from '@/api/upload';

const MEGABYTE = 1024 * 1024;
/** Наибольший размер одной отправки (п. 4.2.4 ТЗ). */
const MAX_SIZE = 100 * MEGABYTE;

/**
 * Делит выбранные файлы на подходящие и неподходящие по расширению. Окончательно их проверяет сервер.
 *
 * @param accept расширения через запятую: «.docx,.pdf»
 */
export function sortFiles<T extends { name: string }>(files: T[], accept: string) {
  const extensions = accept.split(',');
  const suits = ({ name }: T) => extensions.some((extension) => name.toLowerCase().endsWith(extension));
  return { suitable: files.filter(suits), rejected: files.filter((file) => !suits(file)) };
}

/** Почему файлы нельзя отправить. */
export function findProblem(files: LocalFile[]): string | undefined {
  if (files.length === 0) {
    return 'Добавьте хотя бы один файл.';
  }
  const size = files.reduce((sum, file) => sum + file.size, 0);
  return size > MAX_SIZE ? `Файлы вместе занимают ${formatSize(size)}, а отправить можно не больше 100 МБ.` : undefined;
}

export function formatSize(bytes: number) {
  const [value, unit] = bytes < MEGABYTE ? [bytes / 1024, 'КБ'] : [bytes / MEGABYTE, 'МБ'];
  // Округление вверх: файл чуть больше предела не должен выглядеть подходящим.
  return `${String(Math.ceil(value * 10) / 10).replace('.', ',')} ${unit}`;
}

/** @param now время сервера: часы телефона могут идти неверно */
export const isOverdue = (deadline: string | null, now: number) => deadline !== null && now > Date.parse(deadline);
