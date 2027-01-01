import type { SubjectAccess } from 'lms-client';

type Group = SubjectAccess['groups'][number];

/** Отметки, сделанные на экране и ещё не сохранённые: идентификатор группы и нужна ли она предмету. */
export type GroupMarks = Record<number, boolean>;

export const isMarked = (group: Group, marks: GroupMarks) => marks[group.id] ?? group.enrolled;

/** Отличаются ли отметки от того, что хранит сервер. */
export const hasChanges = (groups: Group[], marks: GroupMarks) =>
  groups.some((group) => isMarked(group, marks) !== group.enrolled);

/** Полный список групп предмета: сервер заменяет им прежний. */
export const markedIds = (groups: Group[], marks: GroupMarks) =>
  groups.filter((group) => isMarked(group, marks)).map(({ id }) => id);

export function findGroups(groups: Group[], search: string) {
  const text = search.trim().toLowerCase();
  return groups.filter(({ name }) => name.toLowerCase().includes(text));
}
