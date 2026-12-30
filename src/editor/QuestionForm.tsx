import { useDeleteQuestion, useSaveQuestion, type SavedQuestion } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialActions } from '@/course/MaterialActions';
import { Select } from '@/ui/choice';
import { Field } from '@/ui/controls';
import { AnswerFields } from './AnswerFields';
import {
  changeType,
  findQuestionProblem,
  initialQuestion,
  QUESTION_TYPES,
  toQuestionForm,
  type QuestionType,
  type QuestionValues,
} from './questionValues';

type Props = {
  test: { id: number; subjectId: number };
  /** Без него создаётся новый вопрос. */
  saved?: SavedQuestion;
};

const TYPES = Object.entries(QUESTION_TYPES).map(([id, text]) => ({ id, text }));

/** Вопрос любого вида. Начатые и завершённые попытки хранят его копию и не меняются. */
export function QuestionForm({ test, saved }: Props) {
  const [initial] = useState(() => initialQuestion(saved?.question));
  const [values, setValues] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const saving = useSaveQuestion(test, saved?.id);
  const deletion = useDeleteQuestion(test);
  const busy = saving.isPending || deletion.isPending;

  const set = (change: Partial<QuestionValues>) => setValues((current) => ({ ...current, ...change }));

  const save = () => {
    const found = findQuestionProblem(values);
    setProblem(found);
    if (!found) {
      saving.mutate(toQuestionForm(values));
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label="Текст вопроса"
        value={values.text ?? ''}
        onChangeText={(text) => set({ text })}
        editable={!busy}
        autoComplete="off"
        multiline
      />
      <Select
        label="Вид вопроса"
        options={TYPES}
        selected={values.type}
        disabled={busy}
        onSelect={(type) => setValues((current) => changeType(current, type as QuestionType))}
      />
      <Field
        label="Баллы"
        value={values.points}
        onChangeText={(points) => set({ points })}
        editable={!busy}
        keyboardType="number-pad"
        autoComplete="off"
      />
      <AnswerFields values={values} disabled={busy} onChange={set} />
      <MaterialActions
        kind="question"
        saving={saving}
        deletion={deletion}
        changed={JSON.stringify(values) !== JSON.stringify(initial)}
        problem={problem}
        onProblem={setProblem}
        onSave={save}
        onDelete={saved && (() => deletion.mutate(saved.id))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
