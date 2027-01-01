import {
  ASSESSMENT_TYPES,
  SUBJECT_TYPES,
  type Account,
  type AccountForm,
  type AccountRole,
  type Group,
  type GroupForm,
  type SubjectForm,
  type SubjectRecord,
} from 'lms-client';
import type { PickOption } from '@/ui/PickList';

export const ROLES: Record<AccountRole, { one: string; many: string }> = {
  ROLE_STUDENT: { one: 'Студент', many: 'Студенты' },
  ROLE_TEACHER: { one: 'Преподаватель', many: 'Преподаватели' },
  ROLE_DEANERY: { one: 'Сотрудник деканата', many: 'Сотрудники деканата' },
};

/** Записи администратора в том виде, в каком их вводят. Идентификаторы — строки, как в списках выбора. */
export type AccountValues = {
  role: AccountRole;
  fullName: string;
  email: string;
  password: string;
  description: string;
  /** Пустая строка — без группы. */
  groupId: string;
  subjectIds: string[];
};
export type GroupValues = { name: string; studentIds: string[] };
export type SubjectValues = Pick<SubjectForm, 'subjectType' | 'assessmentType'> & {
  title: string;
  description: string;
  teacherIds: string[];
  groupIds: string[];
};

const ids = (records: { id: string | number }[]) => records.map(({ id }) => String(id));

export const accountValues = (role: AccountRole, account?: Account): AccountValues => ({
  role,
  fullName: account?.fullName ?? '',
  email: account?.email ?? '',
  password: '',
  description: account?.description ?? '',
  groupId: String(account?.groupId ?? ''),
  subjectIds: ids(account?.subjects ?? []),
});

export const groupValues = (group?: Group): GroupValues => ({
  name: group?.name ?? '',
  studentIds: ids(group?.students ?? []),
});

export const subjectValues = (subject?: SubjectRecord): SubjectValues => ({
  title: subject?.title ?? '',
  description: subject?.description ?? '',
  subjectType: subject?.subjectType ?? 'STANDARD',
  assessmentType: subject?.assessmentType ?? 'EXAM',
  teacherIds: ids(subject?.teachers ?? []),
  groupIds: ids(subject?.groups ?? []),
});

const numbers = (selected: string[]) => selected.map(Number).sort((a, b) => a - b);

/** Группа есть только у студента, предметы — только у преподавателя. */
export const toAccountForm = (values: AccountValues): AccountForm => ({
  role: values.role,
  fullName: values.fullName.trim(),
  email: values.email.trim(),
  password: values.password || null,
  description: values.description.trim() || null,
  groupId: values.role === 'ROLE_STUDENT' && values.groupId ? Number(values.groupId) : null,
  subjectIds: values.role === 'ROLE_TEACHER' ? numbers(values.subjectIds) : null,
});

export const toGroupForm = ({ name, studentIds }: GroupValues): GroupForm => ({
  name: name.trim(),
  studentIds: [...studentIds].sort(),
});

export const toSubjectForm = (values: SubjectValues): SubjectForm => ({
  ...values,
  title: values.title.trim(),
  description: values.description.trim() || null,
  teacherIds: [...values.teacherIds].sort(),
  groupIds: numbers(values.groupIds),
});

/** Экзамен бывает только у стандартной дисциплины, у остальных его заменяет дифференцированный зачёт. */
export const changeSubjectType = (
  values: SubjectValues,
  subjectType: SubjectValues['subjectType'],
): Pick<SubjectValues, 'subjectType' | 'assessmentType'> => ({
  subjectType,
  assessmentType:
    subjectType !== 'STANDARD' && values.assessmentType === 'EXAM' ? 'DIFF_CREDIT' : values.assessmentType,
});

/** Почему форму нельзя отправить. Формат почты, длину пароля и занятость проверяет сервер. */
export function findAccountProblem({ fullName, email, password }: AccountValues, isNew: boolean) {
  if (!fullName.trim()) {
    return 'Введите ФИО.';
  }
  if (!email.trim()) {
    return 'Введите адрес электронной почты.';
  }
  return isNew && !password.trim() ? 'Введите пароль.' : undefined;
}

/** Оставляет выбранные записи, которые ещё существуют: пока экран открыт, их могли удалить. */
export function keepKnown(selected: string[], options: PickOption[]) {
  const known = new Set(options.map(({ id }) => id));
  return selected.filter((id) => known.has(id));
}

const join = (parts: (string | false | null | undefined)[], separator = ' · ') => parts.filter(Boolean).join(separator);

export const describeAccount = ({ role, email, groupName, subjects, blocked }: Account) =>
  join([
    email,
    role === 'ROLE_STUDENT' && (groupName ?? 'без группы'),
    role === 'ROLE_TEACHER' && `предметов: ${subjects.length}`,
    blocked && 'вход закрыт',
  ]);

export const describeRecord = ({ subjectType, assessmentType, published, teachers, groups }: SubjectRecord) =>
  join(
    [
      join([SUBJECT_TYPES[subjectType], ASSESSMENT_TYPES[assessmentType], !published && 'черновик']),
      teachers.length > 0 ? teachers.map(({ fullName }) => fullName).join(', ') : 'Преподаватель не назначен',
      groups.length > 0 && `Группы: ${groups.map(({ name }) => name).join(', ')}`,
    ],
    '\n',
  );

export const studentOption = ({ id, fullName, groupName }: Account): PickOption => ({
  id,
  name: fullName,
  text: `${fullName} · ${groupName ?? 'без группы'}`,
});

export const teacherOption = ({ id, fullName, email }: Account): PickOption => ({
  id,
  name: fullName,
  text: `${fullName} · ${email}`,
});

export const namedOption = (id: number, name: string): PickOption => ({ id: String(id), name, text: name });
