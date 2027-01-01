import { Fragment, useState, type ReactNode } from 'react';
import { Select } from '@/ui/choice';
import { ALL_GROUPS, groupNames } from './entries';

type Student = { studentId: string; groupName: string };

type Props<T> = { students: T[]; children: (student: T) => ReactNode };

/** Список студентов. Если групп несколько, можно оставить одну. */
export function StudentsByGroup<T extends Student>({ students, children }: Props<T>) {
  const [selected, setSelected] = useState(ALL_GROUPS);
  const groups = groupNames(students);
  // После обновления данных выбранной группы может уже не быть.
  const group = groups.includes(selected) ? selected : ALL_GROUPS;
  const shown = students.filter(({ groupName }) => group === ALL_GROUPS || groupName === group);
  return (
    <>
      {groups.length > 1 && (
        <Select
          label="Группа"
          options={[ALL_GROUPS, ...groups].map((name) => ({ id: name, text: name }))}
          selected={group}
          onSelect={setSelected}
        />
      )}
      {shown.map((student) => (
        <Fragment key={student.studentId}>{children(student)}</Fragment>
      ))}
    </>
  );
}
