import { useAccounts, useGroup } from 'lms-client';
import { FormScreen } from './FormScreen';
import { GroupForm } from './GroupForm';
import { useFormQuery } from './useFormQuery';
import { studentOption } from './values';

/** Экран учебной группы. Без `id` создаётся новая. */
export function GroupScreen({ id }: { id?: number }) {
  const group = useGroup(id);
  const students = useAccounts('ROLE_STUDENT');
  return (
    <FormScreen query={useFormQuery(id === undefined ? undefined : group, [students])}>
      {({ record }) => <GroupForm group={record} students={(students.data ?? []).map(studentOption)} />}
    </FormScreen>
  );
}
