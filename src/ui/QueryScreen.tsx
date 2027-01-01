import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Button, textStyles } from './controls';
import { LoadState, type Loading } from './LoadState';
import { colors } from './theme';

type Props<T> = { query: Loading & { data: T | undefined }; children: (data: T) => ReactNode };

/** Экран с данными сервера: загрузка, ошибка с повтором, обновление при открытии и жестом вниз (п. 4.2.10 ТЗ). */
export function QueryScreen<T>({ query, children }: Props<T>) {
  const { data, error, isFetching, refetch } = query;
  const [pulled, setPulled] = useState(false);

  // Первый показ загружает сам запрос, обновлять нужно возвращение на экран.
  const opened = useRef(false);
  // Экран может передавать новую функцию при каждой отрисовке, обновлять данные из-за этого нельзя.
  const latest = useRef(refetch);
  useEffect(() => {
    latest.current = refetch;
  }, [refetch]);
  useFocusEffect(
    useCallback(() => {
      if (opened.current) {
        void latest.current();
      }
      opened.current = true;
    }, []),
  );

  const pull = async () => {
    setPulled(true);
    await refetch();
    setPulled(false);
  };

  if (data === undefined) {
    return <LoadState query={query} />;
  }
  return (
    <ScrollView
      contentContainerStyle={pageStyles.page}
      keyboardShouldPersistTaps="handled"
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

export const pageStyles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 32, gap: 12 },
});

const styles = StyleSheet.create({
  stale: { gap: 8 },
});
