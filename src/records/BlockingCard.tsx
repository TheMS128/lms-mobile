import { useBlockAccount, type Account } from 'lms-client';
import { Alert, Text, View } from 'react-native';
import { describeError } from '@/api/client';
import { Button, Card, textStyles } from '@/ui/controls';

/** Вход пользователя в систему. Закрывается сразу, отдельно от сохранения формы. */
export function BlockingCard({ account, disabled }: { account: Account; disabled: boolean }) {
  const blocking = useBlockAccount(account.id);
  const blocked = blocking.data?.blocked ?? account.blocked;

  const close = () =>
    Alert.alert('Закрыть вход?', 'Пользователь не сможет войти, а его открытые сеансы завершатся. Данные сохранятся.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Закрыть вход', style: 'destructive', onPress: () => blocking.mutate(true) },
    ]);

  return (
    <Card>
      <Text style={textStyles.body}>{blocked ? 'Вход закрыт.' : 'Вход открыт.'}</Text>
      <View accessibilityLiveRegion="polite">
        {blocking.error && <Text style={textStyles.error}>Не удалось изменить. {describeError(blocking.error)}</Text>}
      </View>
      <Button
        title={blocked ? 'Открыть вход' : 'Закрыть вход'}
        secondary
        busy={blocking.isPending}
        disabled={disabled}
        onPress={() => (blocked ? blocking.mutate(false) : close())}
      />
    </Card>
  );
}
