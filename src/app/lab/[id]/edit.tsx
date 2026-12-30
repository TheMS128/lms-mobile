import { useLocalSearchParams } from 'expo-router';
import { useCourse, useLabSettings } from 'lms-client';
import { LabForm } from '@/lab/LabForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function EditLab() {
  const { id, subjectId } = useLocalSearchParams<{ id: string; subjectId: string }>();
  const course = useCourse(Number(subjectId));
  const lab = useLabSettings(Number(id));
  // Форма заполняется один раз, поэтому ждёт свежих данных, а не берёт сохранённые раньше.
  const data = course.data && lab.isFetchedAfterMount && lab.data;
  const query = {
    data: data || undefined,
    error: lab.error ?? course.error,
    isFetching: lab.isFetching || course.isFetching,
    refetch: () => Promise.all([lab.refetch(), course.refetch()]),
  };
  return (
    <QueryScreen query={query}>
      {(loaded) => (
        <LabForm subjectId={loaded.subjectId} sections={course.data?.sections ?? []} lab={loaded} />
      )}
    </QueryScreen>
  );
}
