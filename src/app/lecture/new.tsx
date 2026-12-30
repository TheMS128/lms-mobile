import { useLocalSearchParams } from 'expo-router';
import { useCourse } from 'lms-client';
import { LectureForm } from '@/course/LectureForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function NewLecture() {
  const subjectId = Number(useLocalSearchParams<{ subjectId: string }>().subjectId);
  return (
    <QueryScreen query={useCourse(subjectId)}>
      {({ sections }) => <LectureForm subjectId={subjectId} sections={sections} />}
    </QueryScreen>
  );
}
