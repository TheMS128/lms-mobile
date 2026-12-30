import { formatDateTime, formatScore, type Lab } from 'lms-client';
import { StyleSheet, Text, View } from 'react-native';
import { submissionFilePath } from '@/api/download';
import { textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { colors } from '@/ui/theme';

type Version = Lab['versions'][number];
type Props = Pick<Lab, 'versions' | 'score' | 'maxScore'>;

/**
 * Все отправки студента, начиная с последней.
 *
 * @param score действующая оценка: у последней проверенной версии
 */
export function Versions({ versions, score, maxScore }: Props) {
  const [latest] = versions;
  if (!latest) {
    return <Text style={textStyles.body}>Не сдано.</Text>;
  }
  return (
    <>
      {latest.score === null && score !== null && (
        <Text style={textStyles.body}>
          Пока действует прежняя оценка: {formatScore(score)} из {maxScore}.
        </Text>
      )}
      {versions.map((version) => (
        <View key={version.id} style={styles.version}>
          <Text style={textStyles.title}>Версия {version.number}</Text>
          <Text style={textStyles.note}>
            {formatDateTime(version.submissionTime)}
            {version.late && ' · сдано с опозданием'}
          </Text>
          <Text style={styles.state}>{describeState(version, maxScore, version === latest)}</Text>
          {version.teacherComment && (
            <Text style={textStyles.body}>Комментарий преподавателя: {version.teacherComment}</Text>
          )}
          {version.files.length === 0 && <Text style={textStyles.note}>Файлы не сохранились.</Text>}
          {version.files.map((file) => (
            <FileLink key={file.id} name={file.name} path={submissionFilePath(file.id)} />
          ))}
        </View>
      ))}
    </>
  );
}

function describeState({ score }: Version, maxScore: number, latest: boolean) {
  if (score !== null) {
    return `Проверено: ${formatScore(score)} из ${maxScore}`;
  }
  return latest ? 'На проверке' : 'Заменена новой';
}

const styles = StyleSheet.create({
  version: { paddingTop: 12, gap: 4, borderTopWidth: 1, borderTopColor: colors.border },
  state: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
