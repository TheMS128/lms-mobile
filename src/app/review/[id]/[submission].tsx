import { useLocalSearchParams } from 'expo-router';
import { useLabReview } from 'lms-client';
import { KeyboardAvoidingView, StyleSheet, Text } from 'react-native';
import { Versions } from '@/lab/Versions';
import { GradeForm } from '@/review/GradeForm';
import { currentScore } from '@/review/submissions';
import { Card, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Решение студента: файлы всех версий и оценка последней. */
export default function SubmissionScreen() {
  const params = useLocalSearchParams<{ id: string; submission: string }>();
  const query = useLabReview(Number(params.id));
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <QueryScreen query={query}>
        {(lab) => {
          const submission = lab.submissions.find(({ id }) => id === Number(params.submission));
          const latest = submission?.versions[0];
          if (!submission || !latest) {
            return <Text style={textStyles.body}>Решение не найдено. Возможно, его удалили.</Text>;
          }
          return (
            <>
              <Card>
                <Text accessibilityRole="header" style={textStyles.heading}>
                  {submission.studentName}
                </Text>
                <Text style={textStyles.note}>
                  {submission.groupName ?? 'Без группы'} · {lab.title}
                </Text>
                <Versions versions={submission.versions} score={currentScore(submission)} maxScore={lab.maxScore} />
              </Card>
              {/* Новая версия — новая форма: начатая оценка относилась к прежним файлам. */}
              <GradeForm key={latest.id} labId={lab.id} maxScore={lab.maxScore} version={latest} />
            </>
          );
        }}
      </QueryScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
