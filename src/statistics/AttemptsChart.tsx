import { formatDateTime, formatScore } from 'lms-client';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { chartTop, percent, type TestScores } from './scale';

const COLUMN_WIDTH = 84;
/** Место для подписи над самым высоким столбцом. */
const LABEL_HEIGHT = 24;

/** Столбцы с баллами завершённых попыток, от первой к последней. Длинный ряд листается вбок. */
export function AttemptsChart({ test }: { test: TestScores }) {
  const scroll = useRef<ScrollViewInstance>(null);
  const top = chartTop(test);
  // При крупном шрифте системы дата и балл должны помещаться целиком.
  const fontScale = Math.max(useWindowDimensions().fontScale, 1);
  return (
    <View style={styles.test}>
      <Text style={textStyles.title}>{test.title}</Text>
      <Text style={textStyles.note}>Максимум за тест: {formatScore(test.maxScore)}</Text>
      <ScrollView
        ref={scroll}
        horizontal
        contentContainerStyle={[styles.columns, { paddingTop: LABEL_HEIGHT * fontScale }]}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
      >
        {test.scores.map(({ score, finishedAt }, index) => (
          <View
            key={index}
            accessible
            accessibilityLabel={`Попытка ${index + 1}, ${formatDateTime(finishedAt)}: ${formatScore(score)} б.`}
            style={{ width: COLUMN_WIDTH * fontScale }}
          >
            <View style={styles.plot}>
              <View style={[styles.bar, { height: percent(score, top) }]}>
                <Text style={styles.score}>{formatScore(score)}</Text>
              </View>
            </View>
            <Text style={styles.date}>{formatDateTime(finishedAt)}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  test: { paddingTop: 12, marginTop: 6, gap: 4, borderTopWidth: 1, borderTopColor: colors.border },
  // Место для полосы прокрутки.
  columns: { paddingBottom: 8 },
  plot: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
  },
  // Подпись стоит прямо над столбцом, поэтому у коротких столбцов она внизу.
  score: {
    position: 'absolute',
    bottom: '100%',
    left: -30,
    right: -30,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    color: colors.text,
  },
  bar: { width: 28, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.primary },
  date: { paddingTop: 4, paddingHorizontal: 4, fontSize: 12, lineHeight: 16, textAlign: 'center', color: colors.muted },
});
