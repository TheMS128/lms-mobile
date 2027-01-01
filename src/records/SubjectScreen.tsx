import { useAccounts, useGroups, useSubjectRecord } from 'lms-client';
import { FormScreen } from './FormScreen';
import { SubjectForm } from './SubjectForm';
import { useFormQuery } from './useFormQuery';
import { namedOption, teacherOption } from './values';

/** Экран предмета в реестре. Без `id` создаётся новый. */
export function SubjectScreen({ id }: { id?: number }) {
  const subject = useSubjectRecord(id);
  const teachers = useAccounts('ROLE_TEACHER');
  const groups = useGroups();
  return (
    <FormScreen query={useFormQuery(id === undefined ? undefined : subject, [teachers, groups])}>
      {({ record }) => (
        <SubjectForm
          subject={record}
          teachers={(teachers.data ?? []).map(teacherOption)}
          groups={(groups.data ?? []).map((group) => namedOption(group.id, group.name))}
        />
      )}
    </FormScreen>
  );
}
