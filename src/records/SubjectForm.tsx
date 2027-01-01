import { ASSESSMENT_TYPES, SUBJECT_TYPES, useDeleteRecord, useSaveSubject, type SubjectRecord } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialActions } from '@/course/MaterialActions';
import { Select } from '@/ui/choice';
import { Card, Field, textStyles } from '@/ui/controls';
import { PickList, type PickOption } from '@/ui/PickList';
import { changeSubjectType, keepKnown, subjectValues, toSubjectForm, type SubjectValues } from './values';

type Props = {
  /** Без него создаётся новый предмет. */
  subject?: SubjectRecord;
  teachers: PickOption[];
  groups: PickOption[];
};

/** Предмет в реестре: тип, форма аттестации, преподаватели и группы (Ф-24 ТЗ). */
export function SubjectForm({ subject, teachers, groups }: Props) {
  const [initial] = useState(() => subjectValues(subject));
  const [values, setValues] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const saving = useSaveSubject(subject?.id);
  const deletion = useDeleteRecord();
  const busy = saving.isPending || deletion.isPending;

  const set = (change: Partial<SubjectValues>) => setValues((current) => ({ ...current, ...change }));
  const teacherIds = keepKnown(values.teacherIds, teachers);
  const groupIds = keepKnown(values.groupIds, groups);
  const form = toSubjectForm({ ...values, teacherIds, groupIds });

  const save = () => {
    const found = form.title ? undefined : 'Введите название предмета.';
    setProblem(found);
    if (!found) {
      saving.mutate(form);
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
      <Field
        label="Описание"
        value={values.description}
        onChangeText={(description) => set({ description })}
        editable={!busy}
        multiline
        autoComplete="off"
      />
      <Select
        label="Тип дисциплины"
        options={Object.entries(SUBJECT_TYPES).map(([id, text]) => ({ id, text }))}
        selected={values.subjectType}
        disabled={busy}
        onSelect={(id) => set(changeSubjectType(values, id as SubjectValues['subjectType']))}
      />
      <Select
        label="Форма аттестации"
        options={Object.entries(ASSESSMENT_TYPES)
          .filter(([id]) => id !== 'EXAM' || values.subjectType === 'STANDARD')
          .map(([id, text]) => ({ id, text }))}
        selected={values.assessmentType}
        disabled={busy}
        onSelect={(id) => set({ assessmentType: id as SubjectValues['assessmentType'] })}
      />
      <Card>
        <Text accessibilityRole="header" style={textStyles.title}>
          Преподаватели: {teacherIds.length}
        </Text>
        <PickList
          options={teachers}
          selected={teacherIds}
          searchLabel="Найти по ФИО"
          empty="Преподавателей пока нет."
          disabled={busy}
          onChange={(chosen) => set({ teacherIds: chosen })}
        />
      </Card>
      <Card>
        <Text accessibilityRole="header" style={textStyles.title}>
          Учебные группы: {groupIds.length}
        </Text>
        <PickList
          options={groups}
          selected={groupIds}
          searchLabel="Найти по названию"
          empty="Групп пока нет."
          disabled={busy}
          onChange={(chosen) => set({ groupIds: chosen })}
        />
      </Card>
      <Text style={textStyles.note}>
        {subject
          ? 'Материалы и публикация предмета открываются в разделе «Предметы».'
          : 'Новый предмет скрыт от студентов. Материалы и публикация открываются в разделе «Предметы».'}
      </Text>
      <MaterialActions
        kind="subject"
        saving={saving}
        deletion={deletion}
        changed={JSON.stringify(form) !== JSON.stringify(toSubjectForm(initial))}
        problem={problem}
        onProblem={setProblem}
        onSave={save}
        onDelete={subject && (() => deletion.mutate({ kind: 'subject', id: subject.id }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
