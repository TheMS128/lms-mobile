import { useMutation } from '@tanstack/react-query';
import { useLms, type ReportOptions } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { shareData } from '@/api/download';
import { Choice, Select } from '@/ui/choice';
import { Button, Card, textStyles } from '@/ui/controls';
import { PickList } from '@/ui/PickList';
import { colors } from '@/ui/theme';
import { describePerson, findProblem, requestReport, type Kind, type Scope, type Selection } from './selection';

const KINDS: Record<Kind, string> = {
  students: 'Успеваемость студентов',
  teachers: 'Активность преподавателей',
};

const SCOPES: Record<Kind, { id: Scope; text: string }[]> = {
  students: [
    { id: 'all', text: 'Все студенты' },
    { id: 'group', text: 'Одна группа' },
    { id: 'selected', text: 'Выбранные студенты' },
  ],
  teachers: [
    { id: 'all', text: 'Все преподаватели' },
    { id: 'selected', text: 'Выбранные преподаватели' },
  ],
};

/** Отчёты деканата (Ф-20, Ф-21 ТЗ): файл формирует сервер, приложение передаёт его другому приложению. */
export function ReportForm({ options }: { options: ReportOptions }) {
  const lms = useLms();
  const [selection, setSelection] = useState<Selection>({ kind: 'students', scope: 'all', people: [] });
  const [problem, setProblem] = useState<string>();
  const report = useMutation({
    mutationFn: async (chosen: Selection) => {
      const { name, data } = await requestReport(lms, chosen);
      await shareData(name, data);
      return name;
    },
  });

  // Пока экран открыт, группу или человека могли удалить.
  const people = options[selection.kind];
  const actual: Selection = {
    ...selection,
    groupId: options.groups.find(({ id }) => id === selection.groupId)?.id,
    people: selection.people.filter((id) => people.some((person) => person.id === id)),
  };
  const { kind, scope } = actual;

  const change = (next: Partial<Selection>) => {
    setProblem(undefined);
    report.reset();
    setSelection({ ...actual, ...next });
  };
  const create = () => {
    const found = findProblem(actual);
    setProblem(found);
    report.reset();
    if (!found) {
      report.mutate(actual);
    }
  };

  return (
    <>
      <Card>
        <Text accessibilityRole="header" style={textStyles.title}>
          Отчёт
        </Text>
        {(Object.keys(KINDS) as Kind[]).map((id) => (
          <Choice
            key={id}
            kind="radio"
            label={KINDS[id]}
            checked={id === kind}
            disabled={report.isPending}
            onPress={() => id !== kind && change({ kind: id, scope: 'all', people: [] })}
          />
        ))}
      </Card>
      <Card>
        <Text accessibilityRole="header" style={textStyles.title}>
          Кого включить
        </Text>
        {SCOPES[kind].map(({ id, text }) => (
          <Choice
            key={id}
            kind="radio"
            label={text}
            checked={id === scope}
            disabled={report.isPending}
            onPress={() => change({ scope: id })}
          />
        ))}
        {scope === 'group' &&
          (options.groups.length > 0 ? (
            <Select
              label="Группа"
              options={options.groups.map(({ id, name }) => ({ id: String(id), text: name }))}
              selected={actual.groupId === undefined ? undefined : String(actual.groupId)}
              disabled={report.isPending}
              onSelect={(id) => change({ groupId: Number(id) })}
            />
          ) : (
            <Text style={textStyles.body}>Групп пока нет.</Text>
          ))}
        {scope === 'selected' && (
          <PickList
            key={kind}
            options={people.map((person) => ({ id: person.id, name: person.name, text: describePerson(person, kind) }))}
            selected={actual.people}
            searchLabel="Найти по ФИО"
            empty={kind === 'students' ? 'Студентов пока нет.' : 'Преподавателей пока нет.'}
            disabled={report.isPending}
            onChange={(ids) => change({ people: ids })}
          />
        )}
      </Card>
      <View accessibilityLiveRegion="polite">
        {problem && <Text style={textStyles.error}>{problem}</Text>}
        {report.error && <Text style={textStyles.error}>Отчёт не получен. {describeError(report.error)}</Text>}
        {report.isPending && <Text style={textStyles.note}>Большой отчёт может готовиться до минуты.</Text>}
        {report.isSuccess && <Text style={styles.done}>Отчёт сформирован: {report.data}</Text>}
      </View>
      <Button title="Сформировать отчёт" busy={report.isPending} onPress={create} />
    </>
  );
}

const styles = StyleSheet.create({
  done: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: colors.primary },
});
