import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LocalFile } from '@/api/upload';
import { textStyles } from '@/ui/controls';
import { colors, TOUCH } from '@/ui/theme';
import { formatSize } from './files';

type Props = { files: LocalFile[]; disabled: boolean; onRemove: (file: LocalFile) => void };

/** Выбранные, но ещё не отправленные файлы. */
export function PickedFiles({ files, disabled, onRemove }: Props) {
  return files.map((file) => (
    <View key={file.uri} style={styles.file}>
      <Text style={[textStyles.body, styles.name]}>{file.name}</Text>
      <Text style={textStyles.note}>{formatSize(file.size)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Убрать ${file.name}`}
        disabled={disabled}
        onPress={() => onRemove(file)}
        style={[styles.remove, disabled && styles.disabled]}
      >
        <MaterialIcons name="close" size={22} color={colors.muted} />
      </Pressable>
    </View>
  ));
}

export function TransferProgress({ share }: { share: number }) {
  const percent = Math.round(share * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.progress}
    >
      <Text style={textStyles.note}>{share < 1 ? `Передано ${percent} %` : 'Сервер сохраняет файлы'}</Text>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  file: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  remove: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  progress: { gap: 6 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.border },
  bar: { height: 6, backgroundColor: colors.primary },
});
