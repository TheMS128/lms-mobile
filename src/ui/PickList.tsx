import { useState } from 'react';
import { Text, View } from 'react-native';
import { Choice } from './choice';
import { Button, Field, textStyles } from './controls';
import { findByWords, SHOWN } from './search';

/** Запись, которую можно отметить. Имя показывается в итоге выбора, подпись — в списке. */
export type PickOption = { id: string; name: string; text: string };

type Props = {
  options: PickOption[];
  selected: string[];
  /** Подпись поля поиска: «Найти по ФИО». */
  searchLabel: string;
  /** Что показать, если выбирать не из чего. */
  empty: string;
  disabled: boolean;
  onChange: (ids: string[]) => void;
};

/** Выбор нескольких записей из списка с поиском. Отмеченные до открытия экрана стоят первыми. */
export function PickList({ options, selected, searchLabel, empty, disabled, onChange }: Props) {
  const [search, setSearch] = useState('');
  const [first] = useState(() => new Set(selected));
  const marked = new Set(selected);
  const ordered = [...options.filter(({ id }) => first.has(id)), ...options.filter(({ id }) => !first.has(id))];
  const found = findByWords(ordered, search, ({ text }) => text);
  const names = options.filter(({ id }) => marked.has(id)).map(({ name }) => name);

  const toggle = (id: string) =>
    onChange(marked.has(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  if (options.length === 0) {
    return <Text style={textStyles.body}>{empty}</Text>;
  }
  return (
    <>
      {options.length > SHOWN && (
        <Field label={searchLabel} value={search} onChangeText={setSearch} autoComplete="off" autoCorrect={false} />
      )}
      {found.length === 0 && <Text style={textStyles.body}>Ничего не найдено.</Text>}
      <View>
        {found.slice(0, SHOWN).map(({ id, text }) => (
          <Choice
            key={id}
            kind="checkbox"
            label={text}
            checked={marked.has(id)}
            disabled={disabled}
            onPress={() => toggle(id)}
          />
        ))}
      </View>
      {found.length > SHOWN && (
        <Text style={textStyles.note}>
          Показаны первые {SHOWN} из {found.length}. Остальных можно найти поиском.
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
