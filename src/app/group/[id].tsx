import { useLocalSearchParams } from 'expo-router';
import { GroupScreen } from '@/records/GroupScreen';

export default function EditGroup() {
  return <GroupScreen id={Number(useLocalSearchParams<{ id: string }>().id)} />;
}
