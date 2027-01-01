import { router } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';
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
  test: {
    create: 'Создать тест',
    remove: 'Удалить тест',
    removal: 'Тест и его вопросы будут удалены без возможности восстановления.',
    notSaved: 'Тест не сохранён.',
    notRemoved: 'Тест не удалён.',
    sending: 'Тест ещё сохраняется. Если уйти, результат останется неизвестным.',
    changed: 'Изменения теста не сохранены.',
  },
  question: {
    create: 'Добавить вопрос',
    remove: 'Удалить вопрос',
    removal: 'Вопрос будет удалён из теста. В попытках студентов останется его копия.',
    notSaved: 'Вопрос не сохранён.',
    notRemoved: 'Вопрос не удалён.',
    sending: 'Вопрос ещё сохраняется. Если уйти, результат останется неизвестным.',
    changed: 'Изменения вопроса не сохранены.',
  },
  account: {
    create: 'Создать учётную запись',
    remove: 'Удалить учётную запись',
    removal: 'Пользователь больше не сможет войти. Восстановить учётную запись нельзя.',
    notSaved: 'Учётная запись не сохранена.',
    notRemoved: 'Учётная запись не удалена.',
    sending: 'Учётная запись ещё сохраняется. Если уйти, результат останется неизвестным.',
    changed: 'Изменения учётной записи не сохранены.',
  },
  group: {
    create: 'Создать группу',
    remove: 'Удалить группу',
    removal: 'Студенты останутся без группы и потеряют доступ к её предметам. Восстановить группу нельзя.',
    notSaved: 'Группа не сохранена.',
    notRemoved: 'Группа не удалена.',
    sending: 'Группа ещё сохраняется. Если уйти, результат останется неизвестным.',
    changed: 'Изменения группы не сохранены.',
  },
  subject: {
    create: 'Создать предмет',
    remove: 'Удалить предмет',
    removal:
      'Вместе с предметом будут удалены его лекции, тесты, практические работы и решения студентов. ' +
      'Восстановить их нельзя.',
    notSaved: 'Предмет не сохранён.',
    notRemoved: 'Предмет не удалён.',
    sending: 'Предмет ещё сохраняется. Если уйти, результат останется неизвестным.',
    changed: 'Изменения предмета не сохранены.',
  },
};

type Action = { isPending: boolean; isSuccess: boolean; error: Error | null; reset: () => void };

type Props = {
  kind: keyof typeof TEXTS;
  saving: Action;
  deletion: Action;
  changed: boolean;
  /** Что исправить в форме до отправки. */
  problem?: string;
  onProblem: (problem: string | undefined) => void;
  /** Доля переданного, если отправляются файлы. */
  share?: number;
  onSave: () => void;
  /** Куда перейти после сохранения вместо прежнего экрана. */
  onSaved?: () => void;
  /** Без него материал ещё не создан. */
  onDelete?: () => void;
};

/** Низ формы материала или записи администратора: сохранение и удаление. После любого из них экран закрывается. */
export function MaterialActions({
  kind,
  saving,
  deletion,
  changed,
  problem,
  onProblem,
  share,
  onSave,
  onSaved = () => router.back(),
  onDelete,
}: Props) {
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
  const leave = useEffectEvent(() => (saving.isSuccess ? onSaved() : router.back()));
  useEffect(() => {
    if (done) {
      leave();
    }
  }, [done]);

  // Сообщение о прежнем действии заслонило бы ответ на новое.
  const save = () => {
    deletion.reset();
    onSave();
  };
  const remove = (send: () => void) => {
    onProblem(undefined);
    saving.reset();
    send();
  };

  const confirmDeletion = (send: () => void) =>
    Alert.alert(`${texts.remove}?`, texts.removal, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => remove(send) },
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
        title={onDelete ? 'Сохранить' : texts.create}
        busy={sending}
        disabled={deletion.isPending}
        onPress={save}
      />
      {onDelete && (
        <Button
          title={texts.remove}
          secondary
          busy={deletion.isPending}
          disabled={sending}
          onPress={() => confirmDeletion(onDelete)}
        />
      )}
    </>
  );
}
