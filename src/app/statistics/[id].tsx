import { useLocalSearchParams } from 'expo-router';
import { useStudentStatistics } from 'lms-client';
import { Text } from 'react-native';
import { AttemptsChart } from '@/statistics/AttemptsChart';
import { CompletionCard, GroupCard, ProgressCard } from '@/statistics/cards';
import { Card, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Четыре показателя студента по предмету (п. 4.2.5 ТЗ). */
export default function Statistics() {
  const query = useStudentStatistics(Number(useLocalSearchParams<{ id: string }>().id));
  return (
    <QueryScreen query={query}>
      {(statistics) => (
        <>
          <Text style={textStyles.title}>{statistics.subjectTitle}</Text>
          <ProgressCard statistics={statistics} />
          <CompletionCard statistics={statistics} />
          <GroupCard statistics={statistics} />
          <Card>
            <Text accessibilityRole="header" style={textStyles.heading}>
              Баллы за попытки
            </Text>
            {statistics.attempts.length === 0 && <Text style={textStyles.note}>Завершённых попыток пока нет.</Text>}
            {statistics.attempts.map((test) => (
              <AttemptsChart key={test.testId} test={test} />
            ))}
          </Card>
        </>
      )}
    </QueryScreen>
  );
}
