import { useLocalSearchParams } from 'expo-router';
import { useSubjectAccess } from 'lms-client';
import { Text } from 'react-native';
import { GroupsForm } from '@/access/GroupsForm';
import { PublicationCard } from '@/access/PublicationCard';
import { textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Кому открыт предмет: публикация и учебные группы. */
export default function SubjectAccess() {
  const query = useSubjectAccess(Number(useLocalSearchParams<{ id: string }>().id));
  return (
    <QueryScreen query={query}>
      {(access) => (
        <>
          <Text accessibilityRole="header" style={textStyles.heading}>
            {access.subjectTitle}
          </Text>
          <PublicationCard access={access} />
          <GroupsForm access={access} />
        </>
      )}
    </QueryScreen>
  );
}
