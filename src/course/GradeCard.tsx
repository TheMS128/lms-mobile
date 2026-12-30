import { formatScore, type Course } from 'lms-client';
import { Text } from 'react-native';
import { Card, textStyles } from '@/ui/controls';

export function GradeCard({ grade }: { grade: NonNullable<Course['grade']> }) {
  return (
    <Card>
      <Text style={textStyles.heading}>
        {grade.finalGrade ? 'Итоговый балл' : 'Текущий балл'}: {formatScore(grade.score)} из 100
      </Text>
      {grade.finalGrade && <Text style={textStyles.title}>Оценка: {grade.finalGrade}</Text>}
      {grade.missingWorks.length > 0 && (
        <Text style={textStyles.note}>Для итоговой оценки осталось: {grade.missingWorks.join(', ')}</Text>
      )}
    </Card>
  );
}
