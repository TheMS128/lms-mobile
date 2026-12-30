import { router, Stack, useLocalSearchParams } from 'expo-router';
import { formatDateTime, formatScore, useStartAttempt, useTest, type Test } from 'lms-client';
import { Text } from 'react-native';
import { describeError } from '@/api/client';
import { useTimed } from '@/testing/useTimed';
import { Button, Card, Row, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

export default function TestScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const query = useTest(id);
  return (
    <>
      <Stack.Screen options={{ title: 'Тест' }} />
      <QueryScreen query={query}>
        {(test) => (
          <>
            <Card>
              <Text accessibilityRole="header" style={textStyles.heading}>
                {test.title}
                {test.hidden && ' (скрыт)'}
              </Text>
              <Text style={textStyles.note}>{test.subjectTitle}</Text>
              <Text style={textStyles.body}>
                Время: {test.timeLimitMinutes ? `${test.timeLimitMinutes} мин` : 'без ограничения'}
              </Text>
              <Text style={textStyles.body}>Осталось попыток: {attemptsLeft(test)}</Text>
              <Text style={textStyles.body}>
                Срок: {test.deadline ? formatDateTime(test.deadline) : 'без ограничения'}
              </Text>
            </Card>
            <Text accessibilityRole="header" style={textStyles.heading}>
              Завершённые попытки
            </Text>
            {test.results.length === 0 && <Text style={textStyles.body}>Вы ещё не проходили этот тест.</Text>}
            {test.results.map((result) => (
              <Row
                key={result.id}
                title={`${formatScore(result.score)} б.`}
                note={formatDateTime(result.finishedAt)}
                onPress={() => router.push({ pathname: '/result/[id]', params: { id: result.id } })}
              />
            ))}
            <Start test={test} />
          </>
        )}
      </QueryScreen>
    </>
  );
}

function attemptsLeft({ maxAttempts, attemptsUsed }: Test) {
  return maxAttempts === null ? 'без ограничения' : `${Math.max(0, maxAttempts - attemptsUsed)} из ${maxAttempts}`;
}

function Start({ test }: { test: Test }) {
  const start = useStartAttempt(test.id);
  const timed = useTimed();
  const open = () => router.push({ pathname: '/test/[id]/attempt', params: { id: test.id } });

  if (test.hasActiveAttempt) {
    return (
      <>
        <Text style={textStyles.body}>У вас есть незавершённая попытка, ответы на месте.</Text>
        <Button title="Продолжить тест" onPress={open} />
      </>
    );
  }
  if (!test.canTake) {
    return <Text style={textStyles.body}>Начать тест нельзя: попытки исчерпаны или срок сдачи истёк.</Text>;
  }
  return (
    <>
      {timed && test.timeLimitMinutes ? (
        <Text style={textStyles.note}>Отсчёт времени начнётся сразу после нажатия кнопки.</Text>
      ) : null}
      {start.error && <Text style={textStyles.error}>{describeError(start.error)}</Text>}
      <Button title="Начать тест" busy={start.isPending} onPress={() => start.mutate(undefined, { onSuccess: open })} />
    </>
  );
}
