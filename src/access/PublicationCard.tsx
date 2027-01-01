import { useAccessAction, type SubjectAccess } from 'lms-client';
import { Alert, Text } from 'react-native';
import { describeError } from '@/api/client';
import { Button, Card, textStyles } from '@/ui/controls';

/** Публикация предмета (Ф-15 ТЗ). Если она невозможна, показаны все причины. */
export function PublicationCard({ access }: { access: SubjectAccess }) {
  const { subjectId, published, problems, groups } = access;
  const action = useAccessAction(subjectId);
  const send = () => action.mutate({ kind: 'publication', published: !published });

  const confirmHiding = () =>
    Alert.alert(
      'Скрыть предмет?',
      'Студенты перестанут видеть предмет и его материалы. Их работы и баллы сохранятся.',
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Скрыть', style: 'destructive', onPress: send },
      ],
    );

  return (
    <Card>
      <Text accessibilityRole="header" style={textStyles.title}>
        {published ? 'Предмет опубликован' : 'Предмет скрыт от студентов'}
      </Text>
      {published && !groups.some(({ enrolled }) => enrolled) && (
        <Text style={textStyles.body}>Студенты его не видят: не назначена ни одна группа.</Text>
      )}
      {problems.length > 0 && <Text style={textStyles.body}>Чтобы опубликовать предмет, исправьте:</Text>}
      {problems.map((problem) => (
        <Text key={problem} style={textStyles.body}>
          • {problem}
        </Text>
      ))}
      {action.error && (
        <Text accessibilityLiveRegion="polite" style={textStyles.error}>
          {describeError(action.error)}
        </Text>
      )}
      <Button
        title={published ? 'Скрыть предмет' : 'Опубликовать предмет'}
        secondary={published}
        busy={action.isPending}
        disabled={problems.length > 0}
        onPress={published ? confirmHiding : send}
      />
    </Card>
  );
}
