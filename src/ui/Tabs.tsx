import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, TOUCH } from './theme';

type Props<T extends string> = { options: Record<T, string>; selected: T; onSelect: (id: T) => void };

/** Переключатель частей одного раздела. */
export function Tabs<T extends string>({ options, selected, onSelect }: Props<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {(Object.entries(options) as [T, string][]).map(([id, text]) => (
        <Pressable
          key={id}
          accessibilityRole="tab"
          accessibilityState={{ selected: id === selected }}
          onPress={() => onSelect(id)}
          style={({ pressed }) => [styles.tab, id === selected && styles.selected, pressed && styles.pressed]}
        >
          <Text style={[styles.text, id === selected && styles.selectedText]}>{text}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tab: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: TOUCH / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.tint },
  pressed: { opacity: 0.7 },
  text: { fontSize: 15, color: colors.text },
  selectedText: { fontWeight: '600', color: colors.primary },
});
