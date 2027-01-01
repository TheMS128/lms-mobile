import { formFields, useDeleteMaterial, useSaveLecture, type Course, type Lecture } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { lectureFilePath } from '@/api/download';
import { uploadLecture, type LocalFile } from '@/api/upload';
import { findSizeProblem } from '@/files/files';
import { PickedFiles } from '@/files/PickedFiles';
import { SavedFiles, useRemovedFiles } from '@/files/SavedFiles';
import { deleteCopy, usePickedFiles } from '@/files/usePickedFiles';
import { useTransfer } from '@/files/useTransfer';
import { Choice } from '@/ui/choice';
import { Button, Field, textStyles } from '@/ui/controls';
import { MaterialActions } from './MaterialActions';
import { SectionSelect } from './SectionSelect';

type Props = {
  subjectId: number;
  sections: Course['sections'];
  /** Без неё создаётся новая лекция. */
  lecture?: Lecture;
};

/** Форма лекции (Ф-12 ТЗ). Сохраняется целиком, после этого экран закрывается. */
export function LectureForm({ subjectId, sections, lecture }: Props) {
  const [title, setTitle] = useState(lecture?.title ?? '');
  const [sectionId, setSectionId] = useState(lecture?.sectionId ?? null);
  const [published, setPublished] = useState(lecture?.published ?? false);
  const { removedIds, toggle } = useRemovedFiles();
  const { files, problem, setProblem, add, remove } = usePickedFiles();
  const { share, transfer } = useTransfer();

  const saving = useSaveLecture((picked: LocalFile[]) => {
    const fields = formFields({ title: title.trim(), sectionId, published, removedFileIds: removedIds });
    return transfer((options) => uploadLecture({ subjectId, id: lecture?.id }, { fields, files: picked }, options));
  });
  const deletion = useDeleteMaterial(subjectId);
  const busy = saving.isPending || deletion.isPending;

  const save = () => {
    const found =
      (title.trim() ? undefined : 'Введите название лекции.') ??
      (!lecture && files.length === 0 ? 'Добавьте хотя бы один файл.' : undefined) ??
      findSizeProblem(files);
    setProblem(found);
    if (!found) {
      saving.mutate(files, { onSuccess: () => files.forEach(deleteCopy) });
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label="Название"
        value={title}
        onChangeText={setTitle}
        editable={!busy}
        maxLength={255}
        autoComplete="off"
      />
      <SectionSelect
        sections={sections}
        selected={sectionId}
        isNew={!lecture}
        disabled={busy}
        onSelect={setSectionId}
      />
      <Choice
        kind="checkbox"
        label="Показывать студентам"
        checked={published}
        disabled={busy}
        onPress={() => setPublished(!published)}
      />
      <Text accessibilityRole="header" style={textStyles.title}>
        Файлы
      </Text>
      {lecture && (
        <SavedFiles
          files={lecture.files}
          path={(fileId) => lectureFilePath(lecture.id, fileId)}
          removedIds={removedIds}
          disabled={busy}
          onToggle={toggle}
        />
      )}
      <PickedFiles files={files} disabled={busy} onRemove={remove} />
      <Button title="Добавить файлы" secondary disabled={busy} onPress={() => void add()} />
      <MaterialActions
        kind="lecture"
        saving={saving}
        deletion={deletion}
        changed={
          files.length > 0 ||
          removedIds.length > 0 ||
          title !== (lecture?.title ?? '') ||
          published !== (lecture?.published ?? false) ||
          sectionId !== (lecture?.sectionId ?? null)
        }
        problem={problem}
        onProblem={setProblem}
        share={files.length > 0 ? share : undefined}
        onSave={save}
        onDelete={lecture && (() => deletion.mutate({ kind: 'lecture', id: lecture.id }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
