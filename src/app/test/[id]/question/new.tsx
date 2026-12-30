import { useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { QuestionForm } from '@/editor/QuestionForm';
import { pageStyles } from '@/ui/QueryScreen';

export default function NewQuestion() {
  const { id, subjectId } = useLocalSearchParams<{ id: string; subjectId: string }>();
  return (
    <ScrollView contentContainerStyle={pageStyles.page} keyboardShouldPersistTaps="handled">
      <QuestionForm test={{ id: Number(id), subjectId: Number(subjectId) }} />
    </ScrollView>
  );
}
