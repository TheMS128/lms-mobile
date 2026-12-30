import { router, Stack, useLocalSearchParams } from 'expo-router';
import { formatDateTime, formatScore, useResult } from 'lms-client';
import { StyleSheet, Text } from 'react-native';
import { Button, Card, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';
import { colors } from '@/ui/theme';

export default function ResultScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const query = useResult(id);
  return (
    <>
      <Stack.Screen options={{ title: 'Результат теста' }} />
      <QueryScreen query={query}>
        {(result) => (
          <>
            <Card>
              <Text accessibilityRole="header" style={textStyles.heading}>
                {result.testTitle}
              </Text>
              <Text style={textStyles.note}>Завершён {formatDateTime(result.finishedAt)}</Text>
              <Text style={styles.score}>{formatScore(result.score)} б.</Text>
            </Card>
            <Button
              title="К тесту"
              onPress={() => router.dismissTo({ pathname: '/test/[id]', params: { id: result.testId } })}
            />
          </>
        )}
      </QueryScreen>
    </>
  );
}

const styles = StyleSheet.create({
  score: { fontSize: 40, lineHeight: 52, fontWeight: '700', color: colors.primary },
});
