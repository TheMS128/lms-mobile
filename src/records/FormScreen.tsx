import { useHeaderHeight } from 'expo-router/react-navigation';
import type { ComponentProps } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import { QueryScreen } from '@/ui/QueryScreen';

/** Экран с формой: поиск по спискам стоит внизу, клавиатура не должна его закрывать. */
export function FormScreen<T>(props: ComponentProps<typeof QueryScreen<T>>) {
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={useHeaderHeight()} style={styles.screen}>
      <QueryScreen {...props} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
