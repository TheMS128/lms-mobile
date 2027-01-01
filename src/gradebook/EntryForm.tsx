import { formatScore, useGradeAction } from 'lms-client';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { parseScore } from '@/review/submissions';
import { Button, Card, Field, textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { useLeaveWarning } from '@/ui/useLeaveWarning';
import { describeGrade, describeState, type Entry } from './entries';

const MAX_SCORE = 100;

/** Ещё не сохранённые правки. Поля, которых здесь нет, показывают данные сервера. */
type Edits = { score?: string; comment?: string };

/** Итоговая оценка студента (Ф-19 ТЗ): корректировка балла с причиной и утверждение. */
export function EntryForm({ subjectId, entry }: { subjectId: number; entry: Entry }) {
  const [edits, setEdits] = useState<Edits>({});
  const [problem, setProblem] = useState<string>();
  const adjusting = useGradeAction(subjectId);
  const signing = useGradeAction(subjectId);

  const saved = {
    score: entry.manualScore === null ? '' : String(entry.manualScore).replace('.', ','),
    comment: entry.comment ?? '',
  };
  const { score, comment } = { ...saved, ...edits };
  const changed = !entry.signed && (score !== saved.score || comment !== saved.comment);
  const busy = adjusting.isPending || signing.isPending;

  useLeaveWarning(changed, {
    title: 'Уйти без сохранения?',
    message: 'Корректировка балла не сохранена.',
    leave: 'Уйти',
  });

  /** Прежние сообщения относятся к прежним значениям. */
  const clear = () => {
    setProblem(undefined);
    adjusting.reset();
    signing.reset();
  };
  const edit = (change: Edits) => {
    clear();
    setEdits((current) => ({ ...current, ...change }));
  };

  const save = () => {
    clear();
    const value = parseScore(score, MAX_SCORE);
    if (value === undefined) {
      setProblem(`Введите балл от 0 до ${MAX_SCORE}, не больше одного знака после запятой.`);
    } else if (!comment.trim()) {
      setProblem('Укажите причину изменения балла.');
    } else {
      adjusting.mutate(
        { kind: 'score', studentId: entry.studentId, score: value, comment: comment.trim() },
        { onSuccess: () => setEdits({}) },
      );
    }
  };

  const sign = () => {
    clear();
    signing.mutate({ kind: 'signature', studentId: entry.studentId });
  };
  const confirmSigning = () =>
    Alert.alert('Утвердить оценку?', `${describeGrade(entry)}. Изменить её после этого будет нельзя.`, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Утвердить', onPress: sign },
    ]);

  const error =
    problem ??
    (adjusting.error ? `Балл не изменён. ${describeError(adjusting.error)}` : undefined) ??
    (signing.error ? `Оценка не утверждена. ${describeError(signing.error)}` : undefined);
  return (
    <>
      <Card>
        <Text accessibilityRole="header" style={textStyles.heading}>
          {entry.studentName}
        </Text>
        <Text style={textStyles.note}>{entry.groupName}</Text>
        <Text style={textStyles.title}>{describeGrade(entry)}</Text>
        <Text style={textStyles.body}>Состояние: {describeState(entry)}</Text>
        {entry.manualScore !== null && (
          <>
            <Text style={textStyles.body}>Сумма за работы и тесты: {formatScore(entry.calculatedScore)}</Text>
            <Text style={textStyles.body}>Причина изменения: {entry.comment}</Text>
          </>
        )}
        {entry.missingWorks.length > 0 && (
          <Text style={textStyles.body}>Не выполнены: {entry.missingWorks.join(', ')}</Text>
        )}
      </Card>
      {!entry.signed && (
        <Card>
          <Text accessibilityRole="header" style={textStyles.title}>
            Изменить балл
          </Text>
          <Field
            label={`Итоговый балл, от 0 до ${MAX_SCORE}`}
            value={score}
            onChangeText={(text) => edit({ score: text })}
            editable={!busy}
            placeholder={formatScore(entry.calculatedScore)}
            keyboardType="numeric"
            autoComplete="off"
          />
          <Field
            label="Причина изменения"
            value={comment}
            onChangeText={(text) => edit({ comment: text })}
            editable={!busy}
            autoComplete="off"
            multiline
          />
          <Button
            title="Сохранить балл"
            secondary
            busy={adjusting.isPending}
            disabled={!changed || signing.isPending}
            onPress={save}
          />
        </Card>
      )}
      <View accessibilityLiveRegion="polite">
        {error && <Text style={textStyles.error}>{error}</Text>}
        {adjusting.isSuccess && <Text style={styles.done}>Балл изменён.</Text>}
        {signing.isSuccess && <Text style={styles.done}>Оценка утверждена.</Text>}
      </View>
      {!entry.signed && (
        <>
          {/* Иначе утвердился бы прежний балл, а не введённый. */}
          {changed && <Text style={textStyles.note}>Чтобы утвердить оценку, сначала сохраните балл.</Text>}
          <Button
            title="Утвердить оценку"
            busy={signing.isPending}
            disabled={changed || adjusting.isPending}
            onPress={confirmSigning}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  done: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
