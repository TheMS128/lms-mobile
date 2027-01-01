import { useAccount, useGroups, useSubjectRecords, type AccountRole } from 'lms-client';
import { AccountForm } from './AccountForm';
import { FormScreen } from './FormScreen';
import { useFormQuery } from './useFormQuery';
import { namedOption } from './values';

/**
 * Экран учётной записи.
 *
 * @param id   без него создаётся новая запись
 * @param role роль новой записи
 */
export function AccountScreen({ id, role = 'ROLE_STUDENT' }: { id?: string; role?: AccountRole }) {
  const account = useAccount(id);
  const groups = useGroups();
  const subjects = useSubjectRecords();
  return (
    <FormScreen query={useFormQuery(id === undefined ? undefined : account, [groups, subjects])}>
      {({ record }) => (
        <AccountForm
          account={record}
          // Записи администратора сервер не выдаёт.
          role={(record?.role as AccountRole | undefined) ?? role}
          groups={(groups.data ?? []).map((group) => namedOption(group.id, group.name))}
          subjects={(subjects.data ?? []).map((subject) => namedOption(subject.id, subject.title))}
        />
      )}
    </FormScreen>
  );
}
