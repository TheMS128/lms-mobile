import { router } from 'expo-router';
import { ApiError } from 'lms-client';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { describeError } from '@/api/client';
import { useAuth } from '@/api/session';
import { Button, Field, textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';

export default function SignIn() {
  const { signIn, expired } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  };

  const ready = email.trim() !== '' && password !== '';
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={styles.name}>
          LMS Mobile
        </Text>
        <Text style={[textStyles.note, styles.hint]}>Войдите с учётной записью, которую выдал администратор.</Text>
        {expired && !error && <Text style={textStyles.body}>Сеанс завершён. Войдите снова.</Text>}
        <Field
          label="Электронная почта"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <Field
          label="Пароль"
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoComplete="current-password"
          secureTextEntry
          onSubmitEditing={() => ready && !busy && void submit()}
        />
        {error && (
          <Text accessibilityLiveRegion="polite" style={textStyles.error}>
            {error}
          </Text>
        )}
        <Button title="Войти" onPress={() => void submit()} busy={busy} disabled={!ready} />
        <Button title="Справка" onPress={() => router.push('/help')} secondary />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function explain(error: unknown) {
  if (error instanceof ApiError && (error.status === 401 || error.status === 400)) {
    return 'Не удалось войти. Проверьте почту и пароль.';
  }
  if (error instanceof ApiError && error.status === 429) {
    return 'Слишком много попыток входа. Повторите позже.';
  }
  return describeError(error);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 24, gap: 16 },
  name: { fontSize: 32, fontWeight: '700', color: colors.primary },
  hint: { marginBottom: 8 },
});
