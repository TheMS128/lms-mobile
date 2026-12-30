import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { formFields, useDeleteMaterial, useSaveLecture, type Course, type FileInfo, type Lecture } from 'lms-client';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { lectureFilePath } from '@/api/download';
import { uploadLecture, type LocalFile } from '@/api/upload';
import { findSizeProblem } from '@/files/files';
import { PickedFiles, TransferProgress } from '@/files/PickedFiles';
import { deleteCopy, usePickedFiles } from '@/files/usePickedFiles';
import { useTransfer } from '@/files/useTransfer';
import { Choice, Select } from '@/ui/choice';
import { Button, Field, textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { colors, TOUCH } from '@/ui/theme';
import { useLeaveWarning } from '@/ui/useLeaveWarning';

/** Раздел, который выберет сервер. */
const DEFAULT_SECTION = '';

type Props = {
  subjectId: number;
  sections: Course['sections'];
  /** Без неё создаётся новая лекция. */
  lecture?: Lecture;
};

/** Форма лекции (Ф-10 ТЗ). Сохраняется целиком, после этого экран закрывается. */
export function LectureForm({ subjectId, sections, lecture }: Props) {
  const [title, setTitle] = useState(lecture?.title ?? '');
  const [sectionId, setSectionId] = useState(lecture ? String(lecture.sectionId) : DEFAULT_SECTION);
  const [published, setPublished] = useState(lecture?.published ?? false);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const { files, problem, setProblem, add, remove } = usePickedFiles();
  const { share, transfer } = useTransfer();

  const saving = useSaveLecture((picked: LocalFile[]) => {
    const fields = formFields({
      title: title.trim(),
      sectionId: sectionId === DEFAULT_SECTION ? null : Number(sectionId),
      published,
      removedFileIds: removedIds,
    });
    return transfer((options) => uploadLecture({ subjectId, id: lecture?.id }, { fields, files: picked }, options));
  });
  const deletion = useDeleteMaterial(subjectId);

  const sending = saving.isPending;
  const busy = sending || deletion.isPending;
  const done = saving.isSuccess || deletion.isSuccess;
  const changed =
    files.length > 0 ||
    removedIds.length > 0 ||
    title !== (lecture?.title ?? '') ||
    published !== (lecture?.published ?? false) ||
    sectionId !== (lecture ? String(lecture.sectionId) : DEFAULT_SECTION);

  useLeaveWarning(
    !done && (changed || sending),
    sending
      ? { title: 'Прервать отправку?', message: 'Лекция ещё передаётся. Если уйти, передача прервётся.', leave: 'Прервать' }
      : { title: 'Уйти без сохранения?', message: 'Изменения лекции не сохранены.', leave: 'Уйти' },
  );
  // Не в onSuccess: пока экран не перерисован, предупреждение ещё действует.
  useEffect(() => {
    if (done) {
      router.back();
    }
  }, [done]);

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

  const confirmDeletion = (id: number) =>
    Alert.alert('Удалить лекцию?', 'Лекция и её файлы будут удалены без возможности восстановления.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => deletion.mutate({ kind: 'lecture', id }) },
    ]);

  const toggleRemoved = (id: number) =>
    setRemovedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const error =
    problem ??
    (saving.error ? `Лекция не сохранена. ${describeError(saving.error)}` : undefined) ??
    (deletion.error ? `Лекция не удалена. ${describeError(deletion.error)}` : undefined);

  const options = sections.map(({ id, title: text }) => ({ id: String(id), text }));
  return (
    <View style={styles.form}>
      <Field label="Название" value={title} onChangeText={setTitle} editable={!busy} maxLength={255} autoComplete="off" />
      <Select
        label="Раздел"
        options={lecture ? options : [{ id: DEFAULT_SECTION, text: 'По умолчанию' }, ...options]}
        selected={sectionId}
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
      {lecture?.files.map((file) => (
        <SavedFile
          key={file.id}
          file={file}
          path={lectureFilePath(lecture.id, file.id)}
          removed={removedIds.includes(file.id)}
          disabled={busy}
          onToggle={() => toggleRemoved(file.id)}
        />
      ))}
      <PickedFiles files={files} disabled={busy} onRemove={remove} />
      <Button title="Добавить файлы" secondary disabled={busy} onPress={() => void add()} />
      <View accessibilityLiveRegion="polite">{error && <Text style={textStyles.error}>{error}</Text>}</View>
      {sending && files.length > 0 && <TransferProgress share={share} />}
      <Button
        title={lecture ? 'Сохранить' : 'Создать лекцию'}
        busy={sending}
        disabled={deletion.isPending}
        onPress={save}
      />
      {lecture && (
        <Button
          title="Удалить лекцию"
          secondary
          busy={deletion.isPending}
          disabled={sending}
          onPress={() => confirmDeletion(lecture.id)}
        />
      )}
    </View>
  );
}

type SavedFileProps = { file: FileInfo; path: string; removed: boolean; disabled: boolean; onToggle: () => void };

/** Файл, который уже есть на сервере. Удаляется вместе с сохранением формы, до этого его можно вернуть. */
function SavedFile({ file, path, removed, disabled, onToggle }: SavedFileProps) {
  return (
    <View style={styles.file}>
      <View style={styles.name}>
        {removed ? (
          <Text style={[textStyles.note, styles.removed]}>{file.name}</Text>
        ) : (
          <FileLink name={file.name} path={path} />
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={removed ? `Вернуть ${file.name}` : `Удалить ${file.name}`}
        disabled={disabled}
        onPress={onToggle}
        style={[styles.toggle, disabled && styles.disabled]}
      >
        <MaterialIcons name={removed ? 'undo' : 'delete-outline'} size={22} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  removed: { textDecorationLine: 'line-through' },
  toggle: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
