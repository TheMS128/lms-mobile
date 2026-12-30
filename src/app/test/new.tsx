import { useLocalSearchParams } from 'expo-router';
import { useCourse } from 'lms-client';
import { NewTestForm } from '@/editor/TestForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function NewTest() {
  const subjectId = Number(useLocalSearchParams<{ subjectId: string }>().subjectId);
  return (
    <QueryScreen query={useCourse(subjectId)}>
      {({ sections }) => <NewTestForm subjectId={subjectId} sections={sections} />}
    </QueryScreen>
  );
}
