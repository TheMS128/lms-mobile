import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { usePreventRemove } from 'expo-router';
import { useLms, type Lab } from 'lms-client';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import type { LocalFile } from '@/api/upload';
import { Button, textStyles } from '@/ui/controls';
import { colors, TOUCH } from '@/ui/theme';
import { findProblem, formatSize, isOverdue, sortFiles } from './files';
import { deleteCopy, useSubmission } from './useSubmission';

/** Файлы можно добавлять по частям и убирать до отправки. */
export function SubmitForm({ lab }: { lab: Lab }) {
  const lms = useLms();
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [problem, setProblem] = useState<string>();
  const submission = useSubmission(lab.id);
  const { isPending: sending, share } = submission;
  const [leaving, setLeaving] = useState(false);

  // Уход с экрана прерывает передачу, поэтому он требует подтверждения (п. 4.4.2 ТЗ).
  usePreventRemove(sending && !leaving, ({ repeat }) =>
    Alert.alert('Прервать отправку?', 'Решение ещё передаётся. Если уйти, передача прервётся.', [
      { text: 'Остаться', style: 'cancel' },
      {
        text: 'Прервать',
        style: 'destructive',
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]),
  );

  const add = async () => {
    try {
      const { assets } = await getDocumentAsync({ multiple: true });
      if (!assets) {
        return;
      }
      const picked = assets.map(({ uri, name, size, mimeType }) => ({
        uri,
        name,
        size: size ?? new File(uri).size,
        type: mimeType,
      }));
      const { suitable, rejected } = sortFiles(picked, lab.accept);
      rejected.forEach(deleteCopy);
      setFiles((current) => [...current, ...suitable]);
      setProblem(
        rejected.length > 0
          ? `Не добавлены, такой тип не принимается: ${rejected.map(({ name }) => name).join(', ')}. ` +
              'Если файл нужен, приложите его в архиве.'
          : undefined,
      );
      submission.reset();
    } catch {
      setProblem('Не удалось прочитать файл. Выберите его ещё раз.');
    }
  };

  const remove = (file: LocalFile) => {
    deleteCopy(file);
    setFiles(files.filter((other) => other !== file));
    setProblem(undefined);
  };

  const send = () => submission.mutate(files, { onSuccess: () => setFiles([]) });

  const submit = () => {
    const found = findProblem(files);
    setProblem(found);
    if (found) {
      return;
    }
    if (isOverdue(lab.deadline, lms.now())) {
      Alert.alert('Срок сдачи истёк', 'Решение будет отмечено как сданное с опозданием.', [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Отправить', onPress: send },
      ]);
    } else {
      send();
    }
  };

  const error = problem ?? (submission.error ? `Решение не отправлено. ${describeError(submission.error)}` : undefined);
  return (
    <View style={styles.form}>
      <Text style={textStyles.note}>
        Принимаются документы, презентации, таблицы, изображения, архивы и файлы с кодом, вместе не больше 100 МБ.
        {lab.versions.length > 0 && ' Отправка создаст новую версию, прежние сохранятся.'}
        {lab.score !== null && ' Прежняя оценка действует, пока преподаватель не проверит новую версию.'}
      </Text>
      {files.map((file) => (
        <View key={file.uri} style={styles.file}>
          <Text style={[textStyles.body, styles.name]}>{file.name}</Text>
          <Text style={textStyles.note}>{formatSize(file.size)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Убрать ${file.name}`}
            disabled={sending}
            onPress={() => remove(file)}
            style={[styles.remove, sending && styles.disabled]}
          >
            <MaterialIcons name="close" size={22} color={colors.muted} />
          </Pressable>
        </View>
      ))}
      <View accessibilityLiveRegion="polite">
        {error && <Text style={textStyles.error}>{error}</Text>}
        {submission.isSuccess && files.length === 0 && <Text style={styles.sent}>Решение отправлено.</Text>}
      </View>
      {sending && <Progress share={share} />}
      <Button title="Добавить файлы" secondary disabled={sending} onPress={() => void add()} />
      <Button
        title={lab.versions.length > 0 ? 'Отправить новую версию' : 'Отправить решение'}
        busy={sending}
        onPress={submit}
      />
    </View>
  );
}

function Progress({ share }: { share: number }) {
  const percent = Math.round(share * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.progress}
    >
      <Text style={textStyles.note}>{share < 1 ? `Передано ${percent} %` : 'Сервер сохраняет файлы'}</Text>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  remove: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  sent: { fontSize: 16, fontWeight: '600', color: colors.primary },
  progress: { gap: 6 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.border },
  bar: { height: 6, backgroundColor: colors.primary },
});
