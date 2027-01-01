import { useAccessAction, type SubjectAccess } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Choice } from '@/ui/choice';
import { Button, Field, textStyles } from '@/ui/controls';
import { useLeaveWarning } from '@/ui/useLeaveWarning';
import { findGroups, hasChanges, isMarked, markedIds, type GroupMarks } from './groupMarks';

/** С таким числом групп список помещается на экране и без поиска. */
const SHORT_LIST = 8;

/** Учебные группы предмета (Ф-16 ТЗ). */
export function GroupsForm({ access: { subjectId, groups } }: { access: SubjectAccess }) {
  const [marks, setMarks] = useState<GroupMarks>({});
  const [search, setSearch] = useState('');
  const saving = useAccessAction(subjectId);
  const changed = hasChanges(groups, marks);
  const found = findGroups(groups, search);

  useLeaveWarning(changed, {
    title: 'Уйти без сохранения?',
    message: 'Изменения в списке групп не сохранены.',
    leave: 'Уйти',
  });

  const mark = (id: number, marked: boolean) => {
    saving.reset();
    setMarks((current) => ({ ...current, [id]: marked }));
  };
  const save = () =>
    saving.mutate({ kind: 'groups', groupIds: markedIds(groups, marks) }, { onSuccess: () => setMarks({}) });

  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={textStyles.title}>
        Группы
      </Text>
      <Text style={textStyles.note}>
        {groups.length > 0
          ? 'Опубликованный предмет видят студенты отмеченных групп.'
          : 'Групп пока нет, их создаёт администратор.'}
      </Text>
      {groups.length > SHORT_LIST && (
        <Field label="Найти группу" value={search} onChangeText={setSearch} autoComplete="off" autoCorrect={false} />
      )}
      {groups.length > 0 && found.length === 0 && <Text style={textStyles.body}>Такой группы нет.</Text>}
      <View>
        {found.map((group) => (
          <Choice
            key={group.id}
            kind="checkbox"
            label={group.name}
            checked={isMarked(group, marks)}
            disabled={saving.isPending}
            onPress={() => mark(group.id, !isMarked(group, marks))}
          />
        ))}
      </View>
      <View accessibilityLiveRegion="polite">
        {saving.error && <Text style={textStyles.error}>Группы не сохранены. {describeError(saving.error)}</Text>}
        {saving.isSuccess && !changed && <Text style={textStyles.note}>Группы сохранены.</Text>}
      </View>
      {groups.length > 0 && (
        <Button title="Сохранить группы" busy={saving.isPending} disabled={!changed} onPress={save} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
