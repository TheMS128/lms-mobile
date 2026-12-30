import { router } from 'expo-router';
import { ScrollView } from 'react-native';
import { Row } from '@/ui/controls';
import { CHAPTERS } from './chapters';

/** Оглавление руководства. Открывается и до входа, и без сети. */
export function HelpList() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {CHAPTERS.map(({ id, title }) => (
        <Row
          key={id}
          title={title}
          onPress={() => router.push({ pathname: '/help/[chapter]', params: { chapter: id } })}
        />
      ))}
    </ScrollView>
  );
}
