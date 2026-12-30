import admin from './chapters/admin.md';
import deanery from './chapters/deanery.md';
import start from './chapters/start.md';
import student from './chapters/student.md';
import teacher from './chapters/teacher.md';

/** Главы руководства. Заголовок главы — первая строка файла. */
export const CHAPTERS = Object.entries({ start, student, teacher, deanery, admin }).map(([id, text]) => ({
  id,
  text,
  title: /^# (.+)$/m.exec(text)?.[1] ?? id,
}));
