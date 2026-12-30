import { formatScore, type StudentStatistics } from 'lms-client';
import { Text } from 'react-native';
import { Card, textStyles } from '@/ui/controls';
import { Meter } from './Meter';

const MAX_SCORE = 100;

type Props = { statistics: StudentStatistics };

export function ProgressCard({ statistics: { score, requiredScore, progress } }: Props) {
  return (
    <Card>
      <Heading>Прогресс</Heading>
      {progress === null ? (
        <Text style={textStyles.note}>Обязательных заданий пока нет.</Text>
      ) : (
        <>
          <Meter label="Выполнено" value={`${progress} %`} part={progress} total={100} />
          <Text style={textStyles.note}>
            Набрано {formatScore(score)} б., обязательные задания дают до {formatScore(requiredScore)} б.
          </Text>
        </>
      )}
    </Card>
  );
}

export function CompletionCard({ statistics: { labs, tests } }: Props) {
  return (
    <Card>
      <Heading>Выполненные задания</Heading>
      <Completion label="Сдано работ" empty="Практических работ пока нет." {...labs} />
      <Completion label="Пройдено тестов" empty="Тестов пока нет." {...tests} />
    </Card>
  );
}

function Completion({ label, empty, done, total }: { label: string; empty: string; done: number; total: number }) {
  return total === 0 ? (
    <Text style={textStyles.note}>{empty}</Text>
  ) : (
    <Meter label={label} value={`${done} из ${total}`} part={done} total={total} />
  );
}

export function GroupCard({ statistics: { score, groupAverage } }: Props) {
  return (
    <Card>
      <Heading>Сравнение с группой</Heading>
      <Meter label="Ваш балл" value={formatScore(score)} part={score} total={MAX_SCORE} />
      <Meter label="Средний балл группы" value={formatScore(groupAverage)} part={groupAverage} total={MAX_SCORE} muted />
      <Text style={textStyles.note}>Среднее считается по всей группе, включая вас.</Text>
    </Card>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={textStyles.heading}>
      {children}
    </Text>
  );
}
