import { formFields, useDeleteMaterial, useSaveLab, type Course, type LabSettings } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { labFilePath } from '@/api/download';
import { uploadLab, type LocalFile } from '@/api/upload';
import { MaterialActions } from '@/course/MaterialActions';
import { SectionSelect } from '@/course/SectionSelect';
import { findSizeProblem } from '@/files/files';
import { PickedFiles } from '@/files/PickedFiles';
import { SavedFiles, useRemovedFiles } from '@/files/SavedFiles';
import { deleteCopy, usePickedFiles } from '@/files/usePickedFiles';
import { useTransfer } from '@/files/useTransfer';
import { Choice } from '@/ui/choice';
import { Button, Field, textStyles } from '@/ui/controls';
import { DateTimeField } from '@/ui/DateTimeField';
import { findLabProblem, initialValues, toLabForm, type LabValues } from './labValues';

type Props = {
  subjectId: number;
  sections: Course['sections'];
  /** Без неё создаётся новая работа. */
  lab?: LabSettings;
};

/** Форма практической работы (Ф-14 ТЗ). Сохраняется целиком, после этого экран закрывается. */
export function LabForm({ subjectId, sections, lab }: Props) {
  const [initial] = useState(() => initialValues(lab));
  const [values, setValues] = useState(initial);
  const { removedIds, toggle } = useRemovedFiles();
  const { files, problem, setProblem, add, remove } = usePickedFiles();
  const { share, transfer } = useTransfer();

  const set = (change: Partial<LabValues>) => setValues((current) => ({ ...current, ...change }));

  const saving = useSaveLab((picked: LocalFile[]) => {
    const fields = formFields(toLabForm(values, removedIds));
    return transfer((options) => uploadLab({ subjectId, id: lab?.id }, { fields, files: picked }, options));
  });
  const deletion = useDeleteMaterial(subjectId);
  const busy = saving.isPending || deletion.isPending;

  const save = () => {
    const fileCount = (lab?.files.length ?? 0) - removedIds.length + files.length;
    const found = findLabProblem(values, fileCount) ?? findSizeProblem(files);
    setProblem(found);
    if (!found) {
      saving.mutate(files, { onSuccess: () => files.forEach(deleteCopy) });
    }
  };

  const flag = (name: 'mandatory' | 'allowChangesAfterGrading' | 'published', label: string) => (
    <Choice
      kind="checkbox"
      label={label}
      checked={values[name]}
      disabled={busy}
      onPress={() => set({ [name]: !values[name] })}
    />
  );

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
        autoComplete="off"
        multiline
      />
      <SectionSelect
        sections={sections}
        selected={values.sectionId}
        isNew={!lab}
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
        label="Наибольший балл"
        value={values.maxScore}
        onChangeText={(maxScore) => set({ maxScore })}
        editable={!busy}
        keyboardType="number-pad"
        autoComplete="off"
      />
      <View>
        {flag('mandatory', 'Обязательная работа')}
        {flag('allowChangesAfterGrading', 'Принимать новые версии после оценки')}
        {flag('published', 'Показывать студентам')}
      </View>
      <Text accessibilityRole="header" style={textStyles.title}>
        Методические материалы
      </Text>
      {lab && (
        <SavedFiles
          files={lab.files}
          path={(fileId) => labFilePath(lab.id, fileId)}
          removedIds={removedIds}
          disabled={busy}
          onToggle={toggle}
        />
      )}
      <PickedFiles files={files} disabled={busy} onRemove={remove} />
      <Button title="Добавить файлы" secondary disabled={busy} onPress={() => void add()} />
      <MaterialActions
        kind="lab"
        saving={saving}
        deletion={deletion}
        changed={
          files.length > 0 || removedIds.length > 0 || JSON.stringify(values) !== JSON.stringify(initial)
        }
        problem={problem}
        onProblem={setProblem}
        share={files.length > 0 ? share : undefined}
        onSave={save}
        onDelete={lab && (() => deletion.mutate({ kind: 'lab', id: lab.id }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
