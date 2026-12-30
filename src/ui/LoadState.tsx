import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Button, textStyles } from './controls';
import { colors } from './theme';

/** Состояние загрузки одного запроса или нескольких вместе. */
export type Loading = { error: Error | null; isFetching: boolean; refetch: () => Promise<unknown> };

/** Экран, пока данных нет: загрузка или ошибка с повтором. */
export function LoadState({ query: { error, isFetching, refetch } }: { query: Loading }) {
  return (
    <View style={styles.center}>
      {error && !isFetching ? (
        <>
          <Text style={[textStyles.error, styles.message]}>{describeError(error)}</Text>
          <Button title="Повторить" onPress={() => void refetch()} />
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Загрузка" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  message: { textAlign: 'center' },
});
