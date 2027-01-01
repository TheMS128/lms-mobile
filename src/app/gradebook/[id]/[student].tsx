import { useLocalSearchParams } from 'expo-router';
import { useGradebook } from 'lms-client';
import { KeyboardAvoidingView, StyleSheet, Text } from 'react-native';
import { EntryForm } from '@/gradebook/EntryForm';
import { textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Итоговая оценка одного студента. */
export default function GradebookEntryScreen() {
  const { id, student } = useLocalSearchParams<{ id: string; student: string }>();
  const query = useGradebook(Number(id));
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <QueryScreen query={query}>
        {({ subjectId, students }) => {
          const entry = students.find(({ studentId }) => studentId === student);
          return entry ? (
            <EntryForm subjectId={subjectId} entry={entry} />
          ) : (
            <Text style={textStyles.body}>Студента больше нет в ведомости.</Text>
          );
        }}
      </QueryScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
