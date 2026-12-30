import { useLocalSearchParams } from 'expo-router';
import { useCourse } from 'lms-client';
import { LabForm } from '@/lab/LabForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function NewLab() {
  const subjectId = Number(useLocalSearchParams<{ subjectId: string }>().subjectId);
  return (
    <QueryScreen query={useCourse(subjectId)}>
      {({ sections }) => <LabForm subjectId={subjectId} sections={sections} />}
    </QueryScreen>
  );
}
