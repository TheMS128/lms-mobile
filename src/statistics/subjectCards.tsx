import type { SubjectStatistics } from 'lms-client';
import { Text } from 'react-native';
import { Card, Heading, textStyles } from '@/ui/controls';
import { Meter } from './Meter';

type Props = { statistics: SubjectStatistics };

export function UncheckedCard({ statistics: { uncheckedLabs } }: Props) {
  return (
    <Card>
      <Heading>Проверка решений</Heading>
      <Text style={textStyles.body}>
        {uncheckedLabs === 0 ? 'Непроверенных решений нет.' : `Непроверенных решений: ${uncheckedLabs}`}
      </Text>
    </Card>
  );
}

export function ScoresCard({ statistics: { students, ranges } }: Props) {
  return (
    <Card>
      <Heading>Текущие баллы</Heading>
      <Text style={textStyles.note}>Всего студентов: {students}. Ниже — сколько из них в каждом интервале.</Text>
      {ranges.map(({ from, to, students: count }) => (
        <Meter key={from} label={`${from}–${to} баллов`} value={String(count)} part={count} total={students} />
      ))}
    </Card>
  );
}

export function FailingCard({ statistics: { students, failingStudents, failingPercent } }: Props) {
  return (
    <Card>
      <Heading>Неуспевающие</Heading>
      <Meter
        label={`${failingStudents} из ${students}`}
        value={`${failingPercent} %`}
        part={failingStudents}
        total={students}
      />
      <Text style={textStyles.note}>Текущий балл этих студентов пока соответствует неудовлетворительной оценке.</Text>
    </Card>
  );
}
