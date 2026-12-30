import { useLms, type Lab } from 'lms-client';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { findSizeProblem } from '@/files/files';
import { PickedFiles, TransferProgress } from '@/files/PickedFiles';
import { usePickedFiles } from '@/files/usePickedFiles';
import { Button, textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { useLeaveWarning } from '@/ui/useLeaveWarning';
import { isOverdue } from './overdue';
import { useSubmission } from './useSubmission';

/** Файлы можно добавлять по частям и убирать до отправки. */
export function SubmitForm({ lab }: { lab: Lab }) {
  const lms = useLms();
  const { files, problem, setProblem, add, remove, clear } = usePickedFiles(lab.accept);
  const submission = useSubmission(lab.id);
  const { isPending: sending, share } = submission;

  useLeaveWarning(sending, {
    title: 'Прервать отправку?',
    message: 'Решение ещё передаётся. Если уйти, передача прервётся.',
    leave: 'Прервать',
  });

  const pick = async () => {
    await add();
    submission.reset();
  };

  const send = () => submission.mutate(files, { onSuccess: clear });

  const submit = () => {
    const found = files.length === 0 ? 'Добавьте хотя бы один файл.' : findSizeProblem(files);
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
      <PickedFiles files={files} disabled={sending} onRemove={remove} />
      <View accessibilityLiveRegion="polite">
        {error && <Text style={textStyles.error}>{error}</Text>}
        {submission.isSuccess && files.length === 0 && <Text style={styles.sent}>Решение отправлено.</Text>}
      </View>
      {sending && <TransferProgress share={share} />}
      <Button title="Добавить файлы" secondary disabled={sending} onPress={() => void pick()} />
      <Button
        title={lab.versions.length > 0 ? 'Отправить новую версию' : 'Отправить решение'}
        busy={sending}
        onPress={submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  sent: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
