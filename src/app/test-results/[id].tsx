import { useLocalSearchParams } from 'expo-router';
import { formatDateTime, formatScore, useTestResults } from 'lms-client';
import { Text } from 'react-native';
import { StudentsByGroup } from '@/gradebook/StudentsByGroup';
import { Card, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Результаты студентов по одному тесту (Ф-18 ТЗ). */
export default function TestResultsScreen() {
  const query = useTestResults(Number(useLocalSearchParams<{ id: string }>().id));
  return (
    <QueryScreen query={query}>
      {({ testTitle, results }) => (
        <>
          <Text accessibilityRole="header" style={textStyles.heading}>
            {testTitle}
          </Text>
          {results.length === 0 && <Text style={textStyles.body}>Пока никто не завершил этот тест.</Text>}
          <StudentsByGroup students={results}>
            {({ studentName, groupName, bestScore, attempts, lastAttemptAt }) => (
              <Card>
                <Text style={textStyles.title}>{studentName}</Text>
                <Text style={textStyles.note}>{groupName}</Text>
                <Text style={textStyles.body}>Лучший балл: {formatScore(bestScore)}</Text>
                <Text style={textStyles.note}>
                  Попыток: {attempts}
                  {lastAttemptAt && ` · последняя: ${formatDateTime(lastAttemptAt)}`}
                </Text>
              </Card>
            )}
          </StudentsByGroup>
        </>
      )}
    </QueryScreen>
  );
}
