import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, TOUCH } from './theme';

type ButtonProps = { title: string; onPress: () => void; busy?: boolean; disabled?: boolean; secondary?: boolean };

export function Button({ title, onPress, busy = false, disabled = false, secondary = false }: ButtonProps) {
  const inactive = busy || disabled;
  const color = secondary ? colors.primary : colors.onPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {busy ? <ActivityIndicator color={color} /> : <Text style={[styles.buttonText, { color }]}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ style, ...input }: TextInputProps) {
  return <TextInput style={[styles.input, style]} placeholderTextColor={colors.muted} {...input} />;
}

export function Field({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Input accessibilityLabel={label} {...input} />
    </View>
  );
}

export function Card({ children }: PropsWithChildren) {
  return <View style={styles.card}>{children}</View>;
}

/** Заголовок части экрана. */
export function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={styles.heading}>
      {children}
    </Text>
  );
}

/** Строка списка, которая открывает другой экран. */
export function Row({ title, note, onPress }: { title: string; note?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.title}>{title}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </Pressable>
  );
}

export const textStyles = StyleSheet.create({
  title: { fontSize: 17, lineHeight: 24, fontWeight: '600', color: colors.text },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '700', color: colors.text },
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  note: { fontSize: 14, lineHeight: 20, color: colors.muted },
  error: { fontSize: 15, lineHeight: 22, color: colors.error },
});

const styles = StyleSheet.create({
  ...textStyles,
  button: {
    minHeight: TOUCH,
    borderRadius: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: 14, color: colors.muted },
  input: {
    minHeight: TOUCH,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  card: {
    padding: 16,
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: { minHeight: TOUCH },
});
