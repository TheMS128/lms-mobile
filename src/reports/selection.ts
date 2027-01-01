import type { LmsApi, ReportOptions } from 'lms-client';

export type Person = ReportOptions['students'][number];
export type Kind = 'students' | 'teachers';
export type Scope = 'all' | 'group' | 'selected';

/** Что выбрано на экране отчётов. */
export type Selection = { kind: Kind; scope: Scope; groupId?: number; people: string[] };

/** Группа или адрес помогают отличить однофамильцев. */
export const describePerson = ({ name, email, group }: Person, kind: Kind) =>
  `${name} · ${kind === 'students' ? (group ?? 'без группы') : email}`;

/** Чего не хватает, чтобы сформировать отчёт. */
export function findProblem({ kind, scope, groupId, people }: Selection) {
  if (scope === 'group' && groupId === undefined) {
    return 'Выберите группу.';
  }
  if (scope === 'selected' && people.length === 0) {
    return kind === 'students' ? 'Выберите хотя бы одного студента.' : 'Выберите хотя бы одного преподавателя.';
  }
  return undefined;
}

/** Запрашивает отчёт по выбранным участникам. */
export function requestReport(api: LmsApi, { kind, scope, groupId, people }: Selection) {
  const selected = scope === 'selected' ? people : null;
  return kind === 'students'
    ? api.studentReport({ groupId: scope === 'group' ? (groupId ?? null) : null, studentIds: selected })
    : api.teacherReport({ teacherIds: selected });
}
