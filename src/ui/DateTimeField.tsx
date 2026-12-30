import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { formatDateTime } from 'lms-client';
import { StyleSheet, Text, View } from 'react-native';
import { Button, textStyles } from './controls';

type Props = {
  label: string;
  /** Момент времени в формате ISO. */
  value: string | null;
  /** Что показать без значения. */
  empty: string;
  disabled: boolean;
  onChange: (value: string | null) => void;
};

/** Дата и время по часам телефона: сначала открывается календарь, затем часы. */
export function DateTimeField({ label, value, empty, disabled, onChange }: Props) {
  const pickTime = (date: Date) =>
    DateTimePickerAndroid.open({
      value: date,
      mode: 'time',
      is24Hour: true,
      onValueChange: (_, time) => {
        const moment = new Date(date);
        moment.setHours(time.getHours(), time.getMinutes(), 0, 0);
        onChange(moment.toISOString());
      },
    });

  const pickDate = () => {
    const start = value ? new Date(value) : new Date();
    if (!value) {
      start.setHours(23, 59);
    }
    DateTimePickerAndroid.open({
      value: start,
      mode: 'date',
      onValueChange: (_, date) => {
        const day = new Date(date);
        day.setHours(start.getHours(), start.getMinutes());
        pickTime(day);
      },
    });
  };

  return (
    <View style={styles.field}>
      <Text style={textStyles.body}>
        {label}: {value ? formatDateTime(value) : empty}
      </Text>
      <Button title={value ? 'Изменить срок' : 'Указать срок'} secondary disabled={disabled} onPress={pickDate} />
      {value && <Button title="Убрать срок" secondary disabled={disabled} onPress={() => onChange(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
});
