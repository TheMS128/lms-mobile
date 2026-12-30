import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

type Warning = { title: string; message: string; leave: string };

/** Спрашивает подтверждение, если уход с экрана что-то прервёт или потеряет (п. 4.4.2 ТЗ). */
export function useLeaveWarning(active: boolean, { title, message, leave }: Warning) {
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(active && !leaving, ({ repeat }) =>
    Alert.alert(title, message, [
      { text: 'Остаться', style: 'cancel' },
      {
        text: leave,
        style: 'destructive',
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]),
  );
}
