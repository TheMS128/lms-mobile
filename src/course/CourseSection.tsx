import { router } from 'expo-router';
import { formatDate, formatDateTime, formatScore, useSession, type Course } from 'lms-client';
import { StyleSheet, Text, View } from 'react-native';
import { lectureFilePath } from '@/api/download';
import { Button, Card, textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { colors } from '@/ui/theme';

type Section = Course['sections'][number];
type Item = Section['items'][number];
type Lab = NonNullable<Item['lab']>;

export function CourseSection({ section }: { section: Section }) {
  return (
    <Card>
      <Text accessibilityRole="header" style={textStyles.heading}>
        {section.title}
        {section.hidden && ' (скрыт)'}
      </Text>
      {section.items.length === 0 && <Text style={textStyles.note}>В разделе пока ничего нет.</Text>}
      {section.items.map((item) => (
        <View key={item.id} style={styles.item}>
          <Text style={textStyles.title}>
            {item.title}
            {item.hidden && ' (скрыто)'}
          </Text>
          <ItemDetails item={item} />
        </View>
      ))}
    </Card>
  );
}

function ItemDetails({ item: { lecture, test, lab } }: { item: Item }) {
  if (lecture) {
    return (
      <>
        <Details parts={['Лекция', lecture.dateAdded && formatDate(lecture.dateAdded)]} />
        {lecture.files.map((file) => (
          <FileLink key={file.id} name={file.name} path={lectureFilePath(lecture.id, file.id)} />
        ))}
      </>
    );
  }
  if (test) {
    return (
      <>
        <Details
          parts={[
            test.mandatory ? 'Обязательный тест' : 'Дополнительный тест',
            test.timeLimitMinutes ? `${test.timeLimitMinutes} мин` : 'время без ограничения',
            test.maxAttempts === null ? 'попытки без ограничения' : `попыток: ${test.maxAttempts}`,
            test.deadline ? `срок: ${formatDateTime(test.deadline)}` : 'срок без ограничения',
          ]}
        />
        <Button
          title="Открыть тест"
          secondary
          onPress={() => router.push({ pathname: '/test/[id]', params: { id: test.id } })}
        />
      </>
    );
  }
  if (lab) {
    return (
      <>
        <Details
          parts={[
            lab.mandatory ? 'Обязательная практическая работа' : 'Дополнительная практическая работа',
            `до ${lab.maxScore} б.`,
            lab.deadline && `срок: ${formatDateTime(lab.deadline)}`,
          ]}
        />
        {lab.state && <Text style={styles.state}>{describeState(lab)}</Text>}
        <Button
          title="Открыть работу"
          secondary
          onPress={() => router.push({ pathname: '/lab/[id]', params: { id: lab.id } })}
        />
        <ReviewButton labId={lab.id} />
      </>
    );
  }
  return null;
}

/** Проверяют решения преподаватель и администратор. */
function ReviewButton({ labId }: { labId: number }) {
  const role = useSession().data?.role;
  return role === 'ROLE_TEACHER' || role === 'ROLE_ADMIN' ? (
    <Button
      title="Проверить решения"
      secondary
      onPress={() => router.push({ pathname: '/review/[id]', params: { id: labId } })}
    />
  ) : null;
}

function Details({ parts }: { parts: (string | null)[] }) {
  return <Text style={textStyles.note}>{parts.filter(Boolean).join(' · ')}</Text>;
}

function describeState({ state, score, maxScore }: Lab) {
  switch (state) {
    case 'GRADED':
      return `Проверено: ${formatScore(score ?? 0)} из ${maxScore}`;
    case 'ON_REVIEW':
      // Действует оценка прошлой версии, пока новую не проверили.
      return score === null ? 'На проверке' : `На проверке, пока ${formatScore(score)} из ${maxScore}`;
    default:
      return 'Не сдано';
  }
}

const styles = StyleSheet.create({
  item: { paddingTop: 12, marginTop: 6, gap: 4, borderTopWidth: 1, borderTopColor: colors.border },
  state: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
