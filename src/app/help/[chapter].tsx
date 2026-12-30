import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import Markdown, { type RenderRules } from 'react-native-markdown-display';
import { CHAPTERS } from '@/help/chapters';
import { textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';

const rules: RenderRules = {
  // Перенос строки внутри абзаца — пробел, иначе абзац рвётся.
  softbreak: (node) => <Text key={node.key}> </Text>,
};

export default function Chapter() {
  const { chapter } = useLocalSearchParams<{ chapter: string }>();
  const text = CHAPTERS.find(({ id }) => id === chapter)?.text;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      {text ? (
        <Markdown rules={rules} style={markdown}>
          {text}
        </Markdown>
      ) : (
        <Text style={textStyles.body}>Такой главы нет.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ page: { padding: 16, paddingBottom: 48 } });

const markdown = StyleSheet.create({
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  heading1: { fontSize: 24, lineHeight: 32, fontWeight: '700', marginBottom: 8 },
  heading2: { fontSize: 19, lineHeight: 26, fontWeight: '700', marginTop: 16 },
});
