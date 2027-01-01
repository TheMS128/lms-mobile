import { useLocalSearchParams } from 'expo-router';
import { SubjectScreen } from '@/records/SubjectScreen';

export default function EditSubject() {
  return <SubjectScreen id={Number(useLocalSearchParams<{ id: string }>().id)} />;
}
