import type { UseQueryResult } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Button, textStyles } from './controls';
import { colors } from './theme';

type Props<T> = { query: UseQueryResult<T>; children: (data: T) => ReactNode };

/** Экран с данными сервера: загрузка, ошибка с повтором, обновление при открытии и жестом вниз (п. 4.2.10 ТЗ). */
export function QueryScreen<T>({ query, children }: Props<T>) {
  const { data, error, isFetching, refetch } = query;
  const [pulled, setPulled] = useState(false);

  // Первый показ загружает сам запрос, обновлять нужно возвращение на экран.
  const opened = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (opened.current) {
        void refetch();
      }
      opened.current = true;
    }, [refetch]),
  );

  const pull = async () => {
    setPulled(true);
    await refetch();
    setPulled(false);
  };

  if (data === undefined) {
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
  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={<RefreshControl refreshing={pulled} onRefresh={() => void pull()} colors={[colors.primary]} />}
    >
      {error && (
        <View style={styles.stale}>
          <Text style={textStyles.error}>{describeError(error)} Показаны данные, полученные раньше.</Text>
          <Button title="Повторить" secondary busy={isFetching} onPress={() => void refetch()} />
        </View>
      )}
      {children(data)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 32, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  message: { textAlign: 'center' },
  stale: { gap: 8 },
});
