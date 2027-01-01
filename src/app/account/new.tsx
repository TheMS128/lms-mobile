import { useLocalSearchParams } from 'expo-router';
import type { AccountRole } from 'lms-client';
import { AccountScreen } from '@/records/AccountScreen';

export default function NewAccount() {
  return <AccountScreen role={useLocalSearchParams<{ role?: AccountRole }>().role} />;
}
