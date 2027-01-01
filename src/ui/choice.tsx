import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { textStyles } from './controls';
import { colors, TOUCH } from './theme';

type ChoiceProps = {
  kind: 'radio' | 'checkbox';
  label: string;
  checked: boolean;
  disabled?: boolean;
  onPress: () => void;
};

const ICONS = {
  radio: { on: 'radio-button-checked', off: 'radio-button-unchecked' },
  checkbox: { on: 'check-box', off: 'check-box-outline-blank' },
} as const;

/** Вариант ответа: нажимается вся строка. */
export function Choice({ kind, label, checked, disabled = false, onPress }: ChoiceProps) {
  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.choice, (disabled || pressed) && styles.inactive]}
    >
      <MaterialIcons
        name={ICONS[kind][checked ? 'on' : 'off']}
        size={24}
        color={checked ? colors.primary : colors.muted}
      />
      <Text style={[textStyles.body, styles.text]}>{label}</Text>
    </Pressable>
  );
}

/** Отметка без подписи: стоит рядом с полем, к которому относится. */
export function Mark({ kind, label, checked, disabled = false, onPress }: ChoiceProps) {
  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.mark, (disabled || pressed) && styles.inactive]}
    >
      <MaterialIcons
        name={ICONS[kind][checked ? 'on' : 'off']}
        size={24}
        color={checked ? colors.primary : colors.muted}
      />
    </Pressable>
  );
}

type SelectProps = {
  label: string;
  options: { id: string; text: string }[];
  selected: string | undefined;
  disabled?: boolean;
  onSelect: (id: string) => void;
};

/** Выбор одного значения из списка, который открывается поверх экрана. */
export function Select({ label, options, selected, disabled = false, onSelect }: SelectProps) {
  const [open, setOpen] = useState(false);
  const value = options.find(({ id }) => id === selected)?.text;
  const close = () => setOpen(false);

  return (
    <View style={styles.select}>
      <Text style={textStyles.body}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? 'не выбрано'}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.value, (disabled || pressed) && styles.inactive]}
      >
        <Text style={[textStyles.body, styles.text, !value && styles.placeholder]}>{value ?? 'Выберите…'}</Text>
        <MaterialIcons name="arrow-drop-down" size={24} color={colors.muted} />
      </Pressable>
      <Modal visible={open && !disabled} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Закрыть список" style={styles.backdrop} onPress={close}>
          <View style={styles.list}>
            <ScrollView>
              <Text style={[textStyles.title, styles.listTitle]}>{label}</Text>
              {options.map(({ id, text }) => (
                <Choice
                  key={id}
                  kind="radio"
                  label={text}
                  checked={id === selected}
                  onPress={() => {
                    onSelect(id);
                    close();
                  }}
                />
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  text: { flex: 1 },
  mark: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  inactive: { opacity: 0.6 },
  select: { gap: 6 },
  value: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  placeholder: { color: colors.muted },
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  list: { maxHeight: '80%', padding: 16, borderRadius: 16, backgroundColor: colors.surface },
  listTitle: { marginBottom: 8 },
});
