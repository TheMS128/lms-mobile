import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '@/records/AccountScreen';

export default function EditAccount() {
  return <AccountScreen id={useLocalSearchParams<{ id: string }>().id} />;
}
