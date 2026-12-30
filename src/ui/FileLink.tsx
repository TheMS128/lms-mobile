import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { downloadAndShare } from '@/api/download';
import { textStyles } from './controls';
import { colors, TOUCH } from './theme';

/** Файл сервера: по нажатию скачивается и передаётся другому приложению. */
export function FileLink({ name, path }: { name: string; path: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [share, setShare] = useState<number | null>(null);
  const [error, setError] = useState('');

  const open = async () => {
    setShare(null);
    setState('busy');
    try {
      await downloadAndShare(path, name, setShare);
      setState('idle');
    } catch (e) {
      setError(describeError(e));
      setState('failed');
    }
  };

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Скачать ${name}`}
        disabled={state === 'busy'}
        onPress={() => void open()}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <MaterialIcons name="file-download" size={22} color={colors.primary} />
        <Text style={styles.name}>{name}</Text>
        {state === 'busy' && (
          <Text style={textStyles.note}>{share === null ? 'загрузка' : `${Math.round(share * 100)} %`}</Text>
        )}
      </Pressable>
      {state === 'failed' && <Text style={textStyles.error}>{error} Нажмите на файл, чтобы повторить.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.6 },
  name: { flex: 1, fontSize: 16, color: colors.primary },
});
