import { useDeleteRecord, useSaveAccount, type Account, type AccountRole } from 'lms-client';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialActions } from '@/course/MaterialActions';
import { Choice, Select } from '@/ui/choice';
import { Card, Field, textStyles } from '@/ui/controls';
import { PickList, type PickOption } from '@/ui/PickList';
import { BlockingCard } from './BlockingCard';
import { accountValues, findAccountProblem, keepKnown, ROLES, toAccountForm, type AccountValues } from './values';

type Props = {
  /** Без неё создаётся новая запись. */
  account?: Account;
  role: AccountRole;
  groups: PickOption[];
  subjects: PickOption[];
};

/** Учётная запись студента, преподавателя или сотрудника деканата (Ф-22 ТЗ). */
export function AccountForm({ account, role, groups, subjects }: Props) {
  const [initial] = useState(() => accountValues(role, account));
  const [values, setValues] = useState(initial);
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState<string>();
  const saving = useSaveAccount(account?.id);
  const deletion = useDeleteRecord();
  const busy = saving.isPending || deletion.isPending;

  const set = (change: Partial<AccountValues>) => setValues((current) => ({ ...current, ...change }));
  const subjectIds = keepKnown(values.subjectIds, subjects);
  const groupId = keepKnown([values.groupId], groups)[0] ?? '';
  const form = toAccountForm({ ...values, subjectIds, groupId });

  const save = () => {
    const found = findAccountProblem(values, !account);
    setProblem(found);
    if (!found) {
      saving.mutate(form);
    }
  };

  return (
    <View style={styles.form}>
      {account ? (
        <Text style={textStyles.body}>Роль: {ROLES[values.role].one.toLowerCase()}</Text>
      ) : (
        <Select
          label="Роль"
          options={Object.entries(ROLES).map(([id, { one }]) => ({ id, text: one }))}
          selected={values.role}
          disabled={busy}
          onSelect={(id) => set({ role: id as AccountRole })}
        />
      )}
      <Field
        label="ФИО"
        value={values.fullName}
        onChangeText={(fullName) => set({ fullName })}
        editable={!busy}
        maxLength={255}
        autoCapitalize="words"
        autoComplete="off"
      />
      <Field
        label="Электронная почта"
        value={values.email}
        onChangeText={(email) => set({ email })}
        editable={!busy}
        maxLength={255}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
      />
      <Field
        label={account ? 'Новый пароль' : 'Пароль'}
        value={values.password}
        onChangeText={(password) => set({ password })}
        editable={!busy}
        placeholder={account ? 'Не менять' : 'Не короче 8 символов'}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
      />
      <Choice
        kind="checkbox"
        label="Показать пароль"
        checked={visible}
        disabled={busy}
        onPress={() => setVisible(!visible)}
      />
      {account && (
        <Text style={textStyles.note}>
          После смены пароля или почты пользователю придётся войти заново на всех устройствах.
        </Text>
      )}
      <Field
        label="Описание"
        value={values.description}
        onChangeText={(description) => set({ description })}
        editable={!busy}
        multiline
        autoComplete="off"
      />
      {values.role === 'ROLE_STUDENT' && (
        <Select
          label="Учебная группа"
          options={[{ id: '', text: 'Без группы' }, ...groups]}
          selected={groupId}
          disabled={busy}
          onSelect={(id) => set({ groupId: id })}
        />
      )}
      {values.role === 'ROLE_TEACHER' && (
        <Card>
          <Text accessibilityRole="header" style={textStyles.title}>
            Предметы
          </Text>
          <PickList
            options={subjects}
            selected={subjectIds}
            searchLabel="Найти по названию"
            empty="Предметов пока нет."
            disabled={busy}
            onChange={(chosen) => set({ subjectIds: chosen })}
          />
        </Card>
      )}
      {account && <BlockingCard account={account} disabled={busy} />}
      <MaterialActions
        kind="account"
        saving={saving}
        deletion={deletion}
        changed={JSON.stringify(form) !== JSON.stringify(toAccountForm(initial))}
        problem={problem}
        onProblem={setProblem}
        onSave={save}
        onDelete={account && (() => deletion.mutate({ kind: 'account', id: account.id }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
});
