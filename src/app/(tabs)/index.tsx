import { router } from 'expo-router';
import { ASSESSMENT_TYPES, useSubjects } from 'lms-client';
import { Text } from 'react-native';
import { Row, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

export default function Subjects() {
  const query = useSubjects();
  return (
    <QueryScreen query={query}>
      {(subjects) =>
        subjects.length === 0 ? (
          <Text style={textStyles.body}>Предметов пока нет.</Text>
        ) : (
          subjects.map((subject) => (
            <Row
              key={subject.id}
              title={subject.title}
              note={[
                ASSESSMENT_TYPES[subject.assessmentType],
                `лекций: ${subject.lectureCount}`,
                `тестов: ${subject.testCount}`,
                !subject.published && 'черновик',
              ]
                .filter(Boolean)
                .join(' · ')}
              onPress={() => router.push({ pathname: '/subject/[id]', params: { id: subject.id } })}
            />
          ))
        )
      }
    </QueryScreen>
  );
}
