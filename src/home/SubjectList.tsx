import { router } from 'expo-router';
import type { SubjectCard } from 'lms-client';
import { Text } from 'react-native';
import { Row, textStyles } from '@/ui/controls';
import { describeSubject } from './notes';

export function SubjectList({ subjects }: { subjects: SubjectCard[] }) {
  if (subjects.length === 0) {
    return <Text style={textStyles.body}>Предметов пока нет.</Text>;
  }
  return subjects.map((subject) => (
    <Row
      key={subject.id}
      title={subject.title}
      note={describeSubject(subject)}
      onPress={() => router.push({ pathname: '/subject/[id]', params: { id: subject.id } })}
    />
  ));
}
