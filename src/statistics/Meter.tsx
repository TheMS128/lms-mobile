import { StyleSheet, Text, View } from 'react-native';
import { textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { percent } from './scale';

type Props = { label: string; value: string; part: number; total: number; muted?: boolean };

/** Подпись, значение и полоса, заполненная на долю part от total. */
export function Meter({ label, value, part, total, muted = false }: Props) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.meter}>
      <View style={styles.caption}>
        <Text style={[textStyles.body, styles.label]}>{label}</Text>
        <Text style={textStyles.title}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, muted && styles.muted, { width: percent(part, total) }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  meter: { gap: 4, paddingVertical: 4 },
  caption: { flexDirection: 'row', gap: 12 },
  label: { flex: 1 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.tint },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.primary },
  muted: { backgroundColor: colors.muted },
});
