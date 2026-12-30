import { useLocalSearchParams } from 'expo-router';
import { useSubjectStatistics } from 'lms-client';
import { Text } from 'react-native';
import { FailingCard, ScoresCard, UncheckedCard } from '@/statistics/subjectCards';
import { textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Показатели предмета для преподавателя (п. 4.2.5 ТЗ). */
export default function CourseStatistics() {
  const query = useSubjectStatistics(Number(useLocalSearchParams<{ id: string }>().id));
  return (
    <QueryScreen query={query}>
      {(statistics) => (
        <>
          <Text style={textStyles.title}>{statistics.subjectTitle}</Text>
          <UncheckedCard statistics={statistics} />
          {statistics.students === 0 ? (
            <Text style={textStyles.body}>На предмет пока не записан ни один студент.</Text>
          ) : (
            <>
              <ScoresCard statistics={statistics} />
              <FailingCard statistics={statistics} />
            </>
          )}
        </>
      )}
    </QueryScreen>
  );
}
