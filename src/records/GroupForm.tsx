import { useDeleteRecord, useSaveGroup, type Group } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialActions } from '@/course/MaterialActions';
import { Card, Field, textStyles } from '@/ui/controls';
import { PickList, type PickOption } from '@/ui/PickList';
import { groupValues, keepKnown, toGroupForm } from './values';

/** Учебная группа и её состав (Ф-23 ТЗ). Без `group` создаётся новая. */
export function GroupForm({ group, students }: { group?: Group; students: PickOption[] }) {
  const [initial] = useState(() => groupValues(group));
  const [values, setValues] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const saving = useSaveGroup(group?.id);
  const deletion = useDeleteRecord();
  const busy = saving.isPending || deletion.isPending;

  const studentIds = keepKnown(values.studentIds, students);
  const form = toGroupForm({ ...values, studentIds });

  const save = () => {
    const found = form.name ? undefined : 'Введите название группы.';
    setProblem(found);
    if (!found) {
      saving.mutate(form);
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label="Название"
        value={values.name}
        onChangeText={(name) => setValues((current) => ({ ...current, name }))}
        editable={!busy}
        maxLength={255}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect={false}
      />
      <Card>
        <Text accessibilityRole="header" style={textStyles.title}>
          Состав: {studentIds.length}
        </Text>
        <Text style={textStyles.note}>Студент состоит в одной группе: отмеченный перейдёт из прежней.</Text>
        <PickList
          options={students}
          selected={studentIds}
          searchLabel="Найти по ФИО"
          empty="Студентов пока нет."
          disabled={busy}
          onChange={(chosen) => setValues((current) => ({ ...current, studentIds: chosen }))}
        />
      </Card>
      <MaterialActions
        kind="group"
        saving={saving}
        deletion={deletion}
        changed={JSON.stringify(form) !== JSON.stringify(toGroupForm(initial))}
        problem={problem}
        onProblem={setProblem}
        onSave={save}
        onDelete={group && (() => deletion.mutate({ kind: 'group', id: group.id }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
