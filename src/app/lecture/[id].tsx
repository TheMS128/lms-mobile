import { useLocalSearchParams } from 'expo-router';
import { useCourse, useLecture } from 'lms-client';
import { LectureForm } from '@/course/LectureForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function EditLecture() {
  const { id, subjectId } = useLocalSearchParams<{ id: string; subjectId: string }>();
  const course = useCourse(Number(subjectId));
  const lecture = useLecture(Number(id));
  // Форма заполняется один раз, поэтому ждёт свежих данных, а не берёт сохранённые раньше.
  const data = course.data && lecture.isFetchedAfterMount && lecture.data;
  const query = {
    data: data || undefined,
    error: lecture.error ?? course.error,
    isFetching: lecture.isFetching || course.isFetching,
    refetch: () => Promise.all([lecture.refetch(), course.refetch()]),
  };
  return (
    <QueryScreen query={query}>
      {(loaded) => (
        <LectureForm subjectId={loaded.subjectId} sections={course.data?.sections ?? []} lecture={loaded} />
      )}
    </QueryScreen>
  );
}
