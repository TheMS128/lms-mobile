import { router } from 'expo-router';
import { formatScore, type Course } from 'lms-client';
import { Text } from 'react-native';
import { Button, Card, textStyles } from '@/ui/controls';

type Props = { subjectId: number; grade: NonNullable<Course['grade']> };

export function GradeCard({ subjectId, grade }: Props) {
  return (
    <Card>
      <Text style={textStyles.heading}>
        {grade.finalGrade ? 'Итоговый балл' : 'Текущий балл'}: {formatScore(grade.score)} из 100
      </Text>
      {grade.finalGrade && <Text style={textStyles.title}>Оценка: {grade.finalGrade}</Text>}
      {grade.missingWorks.length > 0 && (
        <Text style={textStyles.note}>Для итоговой оценки осталось: {grade.missingWorks.join(', ')}</Text>
      )}
      <Button
        title="Статистика"
        secondary
        onPress={() => router.push({ pathname: '/statistics/[id]', params: { id: subjectId } })}
      />
    </Card>
  );
}
