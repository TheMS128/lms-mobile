import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { FileInfo } from 'lms-client';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { colors, TOUCH } from '@/ui/theme';

/** Файлы сервера, отмеченные к удалению. Удаляются вместе с сохранением формы, до этого их можно вернуть. */
export function useRemovedFiles() {
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const toggle = (id: number) =>
    setRemovedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  return { removedIds, toggle };
}

type Props = {
  files: FileInfo[];
  /** Адрес для скачивания. */
  path: (fileId: number) => string;
  removedIds: number[];
  disabled: boolean;
  onToggle: (fileId: number) => void;
};

/** Файлы, которые уже есть на сервере. */
export function SavedFiles({ files, path, removedIds, disabled, onToggle }: Props) {
  return files.map(({ id, name }) => {
    const removed = removedIds.includes(id);
    return (
      <View key={id} style={styles.file}>
        <View style={styles.name}>
          {removed ? (
            <Text style={[textStyles.note, styles.removed]}>{name}</Text>
          ) : (
            <FileLink name={name} path={path(id)} />
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={removed ? `Вернуть ${name}` : `Удалить ${name}`}
          disabled={disabled}
          onPress={() => onToggle(id)}
          style={[styles.toggle, disabled && styles.disabled]}
        >
          <MaterialIcons name={removed ? 'undo' : 'delete-outline'} size={22} color={colors.muted} />
        </Pressable>
      </View>
    );
  });
}

const styles = StyleSheet.create({
  file: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  removed: { textDecorationLine: 'line-through' },
  toggle: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
