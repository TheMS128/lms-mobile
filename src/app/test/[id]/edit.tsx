import { useLocalSearchParams } from 'expo-router';
import { useCourse, useTestSettings } from 'lms-client';
import { EditTestForm } from '@/editor/TestForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function EditTest() {
  const { id, subjectId } = useLocalSearchParams<{ id: string; subjectId: string }>();
  const course = useCourse(Number(subjectId));
  const test = useTestSettings(Number(id));
  // Форма заполняется один раз, поэтому ждёт свежих данных, а не берёт сохранённые раньше.
  const data = course.data && test.isFetchedAfterMount && test.data;
  const query = {
    data: data || undefined,
    error: test.error ?? course.error,
    isFetching: test.isFetching || course.isFetching,
    refetch: () => Promise.all([test.refetch(), course.refetch()]),
  };
  return (
    <QueryScreen query={query}>
      {(loaded) => <EditTestForm sections={course.data?.sections ?? []} test={loaded} />}
    </QueryScreen>
  );
}
