import { router } from 'expo-router';
import { formatDate, formatDateTime, formatScore, type Course } from 'lms-client';
import { StyleSheet, Text, View } from 'react-native';
import { lectureFilePath } from '@/api/download';
import { Button, Card, textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { colors } from '@/ui/theme';
import { useManagesCourse } from './useManagesCourse';

type Section = Course['sections'][number];
type Item = Section['items'][number];
type Lab = NonNullable<Item['lab']>;

export function CourseSection({ subjectId, section }: { subjectId: number; section: Section }) {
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
          <ItemDetails subjectId={subjectId} item={item} />
        </View>
      ))}
    </Card>
  );
}

function ItemDetails({ subjectId, item: { lecture, test, lab } }: { subjectId: number; item: Item }) {
  const manages = useManagesCourse();
  if (lecture) {
    return (
      <>
        <Details parts={['Лекция', lecture.dateAdded && formatDate(lecture.dateAdded)]} />
        {lecture.files.map((file) => (
          <FileLink key={file.id} name={file.name} path={lectureFilePath(lecture.id, file.id)} />
        ))}
        {manages && (
          <Button
            title="Изменить лекцию"
            secondary
            onPress={() => router.push({ pathname: '/lecture/[id]', params: { id: lecture.id, subjectId } })}
          />
        )}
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
        {manages && (
          <>
            <Button
              title="Результаты студентов"
              secondary
              onPress={() => router.push({ pathname: '/test-results/[id]', params: { id: test.id } })}
            />
            <Button
              title="Изменить тест"
              secondary
              onPress={() => router.push({ pathname: '/test/[id]/edit', params: { id: test.id, subjectId } })}
            />
          </>
        )}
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
        {manages && (
          <>
            <Button
              title="Проверить решения"
              secondary
              onPress={() => router.push({ pathname: '/review/[id]', params: { id: lab.id } })}
            />
            <Button
              title="Изменить работу"
              secondary
              onPress={() => router.push({ pathname: '/lab/[id]/edit', params: { id: lab.id, subjectId } })}
            />
          </>
        )}
      </>
    );
  }
  return null;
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
