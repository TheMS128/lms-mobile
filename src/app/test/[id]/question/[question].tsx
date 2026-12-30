import { useLocalSearchParams } from 'expo-router';
import { useQuestion } from 'lms-client';
import { QuestionForm } from '@/editor/QuestionForm';
import { QueryScreen } from '@/ui/QueryScreen';

export default function EditQuestion() {
  const { question, subjectId } = useLocalSearchParams<{ question: string; subjectId: string }>();
  const query = useQuestion(Number(question));
  // Форма заполняется один раз, поэтому ждёт свежих данных, а не берёт сохранённые раньше.
  const data = query.isFetchedAfterMount ? query.data : undefined;
  return (
    <QueryScreen query={{ ...query, data }}>
      {(saved) => <QuestionForm test={{ id: saved.testId, subjectId: Number(subjectId) }} saved={saved} />}
    </QueryScreen>
  );
}
