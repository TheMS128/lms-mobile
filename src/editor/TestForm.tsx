import { router } from 'expo-router';
import { useCreateTest, useDeleteMaterial, useUpdateTest, type Course, type TestSettings } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialActions } from '@/course/MaterialActions';
import { SectionSelect } from '@/course/SectionSelect';
import { Choice } from '@/ui/choice';
import { Button, Field, Row, textStyles } from '@/ui/controls';
import { DateTimeField } from '@/ui/DateTimeField';
import { QUESTION_TYPES } from './questionValues';
import { findTestProblem, initialValues, toTestForm, type TestValues } from './testValues';

type Props = { subjectId: number; sections: Course['sections'] };

/** Новый тест (Ф-13 ТЗ). После создания открываются его настройки: в них добавляются вопросы. */
export function NewTestForm({ subjectId, sections }: Props) {
  const saving = useCreateTest(subjectId);
  const created = saving.data;
  return (
    <TestFields
      subjectId={subjectId}
      sections={sections}
      saving={saving}
      onSaved={
        created && (() => router.replace({ pathname: '/test/[id]/edit', params: { id: created.id, subjectId } }))
      }
    />
  );
}

/** Настройки теста и список его вопросов. */
export function EditTestForm({ test, sections }: Omit<Props, 'subjectId'> & { test: TestSettings }) {
  return <TestFields subjectId={test.subjectId} sections={sections} test={test} saving={useUpdateTest(test.id)} />;
}

type FieldsProps = Props & {
  test?: TestSettings;
  saving: ReturnType<typeof useUpdateTest>;
  onSaved?: () => void;
};

function TestFields({ subjectId, sections, test, saving, onSaved }: FieldsProps) {
  const [initial] = useState(() => initialValues(test));
  const [values, setValues] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const deletion = useDeleteMaterial(subjectId);
  const busy = saving.isPending || deletion.isPending;

  const set = (change: Partial<TestValues>) => setValues((current) => ({ ...current, ...change }));

  const save = () => {
    const found = findTestProblem(values);
    setProblem(found);
    if (!found) {
      saving.mutate(toTestForm(values));
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label="Название"
        value={values.title}
        onChangeText={(title) => set({ title })}
        editable={!busy}
        maxLength={255}
        autoComplete="off"
      />
      <SectionSelect
        sections={sections}
        selected={values.sectionId}
        isNew={!test}
        disabled={busy}
        onSelect={(sectionId) => set({ sectionId })}
      />
      <DateTimeField
        label="Срок сдачи"
        value={values.deadline}
        empty="не ограничен"
        disabled={busy}
        onChange={(deadline) => set({ deadline })}
      />
      <Field
        label="Время на попытку, минут"
        value={values.timeLimitMinutes}
        onChangeText={(timeLimitMinutes) => set({ timeLimitMinutes })}
        editable={!busy}
        placeholder="Без ограничения"
        keyboardType="number-pad"
        autoComplete="off"
      />
      <Field
        label="Число попыток"
        value={values.maxAttempts}
        onChangeText={(maxAttempts) => set({ maxAttempts })}
        editable={!busy}
        placeholder="Без ограничения"
        keyboardType="number-pad"
        autoComplete="off"
      />
      <Choice
        kind="checkbox"
        label="Обязательный тест"
        checked={values.mandatory}
        disabled={busy}
        onPress={() => set({ mandatory: !values.mandatory })}
      />
      {test ? (
        <>
          <Choice
            kind="checkbox"
            label="Показывать студентам"
            checked={values.published}
            disabled={busy}
            onPress={() => set({ published: !values.published })}
          />
          {test.problems.length > 0 && (
            <Text style={textStyles.note}>Пока тест нельзя показать студентам. {test.problems.join(' ')}</Text>
          )}
          <Questions test={test} />
        </>
      ) : (
        <Text style={textStyles.note}>Вопросы добавляются после создания теста. До этого студенты его не видят.</Text>
      )}
      <MaterialActions
        kind="test"
        saving={saving}
        deletion={deletion}
        changed={JSON.stringify(values) !== JSON.stringify(initial)}
        problem={problem}
        onProblem={setProblem}
        onSave={save}
        onSaved={onSaved}
        onDelete={test && (() => deletion.mutate({ kind: 'test', id: test.id }))}
      />
    </View>
  );
}

function Questions({ test: { id, subjectId, published, questions } }: { test: TestSettings }) {
  const total = questions.reduce((sum, { points }) => sum + points, 0);
  return (
    <>
      <Text accessibilityRole="header" style={textStyles.title}>
        Вопросы
      </Text>
      <Text style={textStyles.note}>
        {questions.length > 0 ? `Вопросов: ${questions.length}, баллов: ${total}.` : 'Вопросов пока нет.'} Вопросы
        сохраняются сразу, отдельно от настроек.
      </Text>
      {published && questions.length === 0 && (
        <Text style={textStyles.error}>Студенты видят этот тест пустым. Добавьте вопросы или скройте его.</Text>
      )}
      {questions.map((question, index) => (
        <Row
          key={question.id}
          title={`${index + 1}. ${question.text}`}
          note={`${QUESTION_TYPES[question.type]} · ${question.points} б.`}
          onPress={() =>
            router.push({
              pathname: '/test/[id]/question/[question]',
              params: { id, question: question.id, subjectId },
            })
          }
        />
      ))}
      <Button
        title="Добавить вопрос"
        secondary
        onPress={() => router.push({ pathname: '/test/[id]/question/new', params: { id, subjectId } })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
