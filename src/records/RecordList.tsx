import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Field, Row, textStyles } from '@/ui/controls';
import type { Loading } from '@/ui/LoadState';
import { QueryScreen } from '@/ui/QueryScreen';
import { findByWords, SHOWN } from '@/ui/search';

type Item = { id: string | number; title: string; note: string; search: string };

type Props<T> = {
  query: Loading & { data: T[] | undefined };
  toItem: (record: T) => Item;
  /** Переключатели над списком. */
  header: ReactNode;
  searchLabel: string;
  empty: string;
  addTitle: string;
  onAdd: () => void;
  onOpen: (record: T) => void;
};

/** Список записей администратора с поиском и кнопкой добавления под ним. */
export function RecordList<T>({ query, toItem, header, searchLabel, empty, addTitle, onAdd, onOpen }: Props<T>) {
  const [search, setSearch] = useState('');
  return (
    <>
      <View style={styles.list}>
        <QueryScreen query={query}>
          {(records) => {
            const items = records.map((record) => ({ ...toItem(record), record }));
            const found = findByWords(items, search, (item) => item.search);
            return (
              <>
                {header}
                <Field
                  label={searchLabel}
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                  autoComplete="off"
                  autoCorrect={false}
                />
                {found.length === 0 && (
                  <Text style={textStyles.body}>{records.length === 0 ? empty : 'Ничего не найдено.'}</Text>
                )}
                {found.slice(0, SHOWN).map(({ id, title, note, record }) => (
                  <Row key={id} title={title} note={note} onPress={() => onOpen(record)} />
                ))}
                {found.length > SHOWN && (
                  <Text style={textStyles.note}>
                    Показаны первые {SHOWN} из {found.length}. Остальные записи можно найти поиском.
                  </Text>
                )}
              </>
            );
          }}
        </QueryScreen>
      </View>
      <View style={styles.footer}>
        <Button title={addTitle} onPress={onAdd} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  footer: { paddingHorizontal: 16, paddingVertical: 12 },
});
