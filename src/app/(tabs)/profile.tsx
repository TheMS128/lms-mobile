import { useSession, type Session } from 'lms-client';
import { useState } from 'react';
import { Text } from 'react-native';
import { useAuth } from '@/api/session';
import { Button, Card, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';
import { version } from '../../../package.json';

const ROLES: Record<Session['role'], string> = {
  ROLE_STUDENT: 'Студент',
  ROLE_TEACHER: 'Преподаватель',
  ROLE_DEANERY: 'Сотрудник деканата',
  ROLE_ADMIN: 'Администратор',
};

export default function Profile() {
  const query = useSession();
  const { signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  return (
    <QueryScreen query={query}>
      {(session) => (
        <>
          <Card>
            <Text style={textStyles.heading}>{session.fullName}</Text>
            <Text style={textStyles.body}>{ROLES[session.role]}</Text>
            <Text style={textStyles.note}>{session.email}</Text>
            {session.role === 'ROLE_STUDENT' && (
              <Text style={textStyles.note}>Группа: {session.group ?? 'не назначена'}</Text>
            )}
          </Card>
          <Button
            title="Выйти"
            secondary
            busy={busy}
            onPress={() => {
              setBusy(true);
              void signOut();
            }}
          />
          <Text style={textStyles.note}>Версия приложения: {version}</Text>
        </>
      )}
    </QueryScreen>
  );
}
