import { useReviewAction, type Submission } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Button, Card, Field, textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { parseScore } from './submissions';

type Props = { labId: number; maxScore: number; version: Submission['versions'][number] };

/** Оценка последней версии. Уже поставленную можно изменить. */
export function GradeForm({ labId, maxScore, version }: Props) {
  const [score, setScore] = useState(version.score === null ? '' : String(version.score).replace('.', ','));
  const [comment, setComment] = useState(version.teacherComment ?? '');
  const [invalid, setInvalid] = useState(false);
  const action = useReviewAction(labId);

  /** Прежнее сообщение относится к прежним значениям. */
  const edit = (set: (text: string) => void) => (text: string) => {
    set(text);
    setInvalid(false);
    action.reset();
  };

  const save = () => {
    const value = parseScore(score, maxScore);
    setInvalid(value === undefined);
    if (value !== undefined) {
      const grade = { score: value, comment: comment.trim() || null, fromDraft: false };
      action.mutate({ kind: 'grade', versionId: version.id, grade });
    }
  };

  return (
    <Card>
      <Text accessibilityRole="header" style={textStyles.heading}>
        Оценка версии {version.number}
      </Text>
      <Field
        label={`Балл, от 0 до ${maxScore}`}
        value={score}
        onChangeText={edit(setScore)}
        editable={!action.isPending}
        keyboardType="numeric"
        autoComplete="off"
      />
      <Field
        label="Комментарий для студента"
        value={comment}
        onChangeText={edit(setComment)}
        editable={!action.isPending}
        autoComplete="off"
        multiline
      />
      <View accessibilityLiveRegion="polite">
        {invalid && (
          <Text style={textStyles.error}>
            Введите балл от 0 до {maxScore}, не больше одного знака после запятой.
          </Text>
        )}
        {action.error && <Text style={textStyles.error}>Оценка не сохранена. {describeError(action.error)}</Text>}
        {action.isSuccess && <Text style={styles.saved}>Оценка сохранена.</Text>}
      </View>
      <Button
        title={version.score === null ? 'Поставить оценку' : 'Изменить оценку'}
        busy={action.isPending}
        onPress={save}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  saved: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
