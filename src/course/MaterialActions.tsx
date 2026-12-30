import { router } from 'expo-router';
import type { Material, useDeleteMaterial } from 'lms-client';
import { useEffect } from 'react';
import { Alert, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { TransferProgress } from '@/files/PickedFiles';
import { Button, textStyles } from '@/ui/controls';
import { useLeaveWarning } from '@/ui/useLeaveWarning';

const TEXTS = {
  lecture: {
    create: 'Создать лекцию',
    remove: 'Удалить лекцию',
    removal: 'Лекция и её файлы будут удалены без возможности восстановления.',
    notSaved: 'Лекция не сохранена.',
    notRemoved: 'Лекция не удалена.',
    sending: 'Лекция ещё передаётся. Если уйти, передача прервётся.',
    changed: 'Изменения лекции не сохранены.',
  },
  lab: {
    create: 'Создать работу',
    remove: 'Удалить работу',
    removal: 'Работа и её методические материалы будут удалены без возможности восстановления.',
    notSaved: 'Работа не сохранена.',
    notRemoved: 'Работа не удалена.',
    sending: 'Работа ещё передаётся. Если уйти, передача прервётся.',
    changed: 'Изменения работы не сохранены.',
  },
};

type Props = {
  kind: keyof typeof TEXTS;
  /** Без него материал ещё не создан. */
  id?: number;
  saving: { isPending: boolean; isSuccess: boolean; error: Error | null; reset: () => void };
  deletion: ReturnType<typeof useDeleteMaterial>;
  changed: boolean;
  /** Что исправить в форме до отправки. */
  problem?: string;
  onProblem: (problem: string | undefined) => void;
  /** Доля переданного, если отправляются файлы. */
  share?: number;
  onSave: () => void;
};

/** Низ формы материала: сохранение и удаление. После любого из них экран закрывается. */
export function MaterialActions({ kind, id, saving, deletion, changed, problem, onProblem, share, onSave }: Props) {
  const texts = TEXTS[kind];
  const sending = saving.isPending;
  const done = saving.isSuccess || deletion.isSuccess;

  useLeaveWarning(
    !done && (changed || sending),
    sending
      ? { title: 'Прервать отправку?', message: texts.sending, leave: 'Прервать' }
      : { title: 'Уйти без сохранения?', message: texts.changed, leave: 'Уйти' },
  );
  // Не в onSuccess: пока экран не перерисован, предупреждение ещё действует.
  useEffect(() => {
    if (done) {
      router.back();
    }
  }, [done]);

  // Сообщение о прежнем действии заслонило бы ответ на новое.
  const save = () => {
    deletion.reset();
    onSave();
  };
  const remove = (material: Material) => {
    onProblem(undefined);
    saving.reset();
    deletion.mutate(material);
  };

  const confirmDeletion = (material: Material) =>
    Alert.alert(`${texts.remove}?`, texts.removal, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => remove(material) },
    ]);

  const error =
    problem ??
    (saving.error ? `${texts.notSaved} ${describeError(saving.error)}` : undefined) ??
    (deletion.error ? `${texts.notRemoved} ${describeError(deletion.error)}` : undefined);
  return (
    <>
      <View accessibilityLiveRegion="polite">{error && <Text style={textStyles.error}>{error}</Text>}</View>
      {sending && share !== undefined && <TransferProgress share={share} />}
      <Button
        title={id === undefined ? texts.create : 'Сохранить'}
        busy={sending}
        disabled={deletion.isPending}
        onPress={save}
      />
      {id !== undefined && (
        <Button
          title={texts.remove}
          secondary
          busy={deletion.isPending}
          disabled={sending}
          onPress={() => confirmDeletion({ kind, id })}
        />
      )}
    </>
  );
}
