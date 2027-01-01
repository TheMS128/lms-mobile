import { useState } from 'react';
import { Text, View } from 'react-native';
import { Choice } from '@/ui/choice';
import { Button, Field, textStyles } from '@/ui/controls';
import { describePerson, findPeople, SHOWN, type Kind, type Person } from './selection';

type Props = { kind: Kind; people: Person[]; selected: string[]; disabled: boolean; onChange: (ids: string[]) => void };

/** Выбор студентов или преподавателей с поиском по ФИО (п. 4.2.7 ТЗ). */
export function PeoplePicker({ kind, people, selected, disabled, onChange }: Props) {
  const [search, setSearch] = useState('');
  const marked = new Set(selected);
  const found = findPeople(people, search);
  const names = people.filter(({ id }) => marked.has(id)).map(({ name }) => name);

  const toggle = (id: string) => onChange(marked.has(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  if (people.length === 0) {
    return (
      <Text style={textStyles.body}>{kind === 'students' ? 'Студентов пока нет.' : 'Преподавателей пока нет.'}</Text>
    );
  }
  return (
    <>
      {people.length > SHOWN && (
        <Field label="Найти по ФИО" value={search} onChangeText={setSearch} autoComplete="off" autoCorrect={false} />
      )}
      {found.length === 0 && <Text style={textStyles.body}>Никого не найдено.</Text>}
      <View>
        {found.slice(0, SHOWN).map((person) => (
          <Choice
            key={person.id}
            kind="checkbox"
            label={describePerson(person, kind)}
            checked={marked.has(person.id)}
            disabled={disabled}
            onPress={() => toggle(person.id)}
          />
        ))}
      </View>
      {found.length > SHOWN && (
        <Text style={textStyles.note}>
          Показаны первые {SHOWN} из {found.length}. Чтобы найти остальных, введите ФИО.
        </Text>
      )}
      {names.length > 0 && (
        <>
          <Text style={textStyles.body}>
            Выбрано: {names.length}. {names.slice(0, SHOWN).join(', ')}
            {names.length > SHOWN && ' и другие'}
          </Text>
          <Button title="Снять выбор" secondary disabled={disabled} onPress={() => onChange([])} />
        </>
      )}
    </>
  );
}
