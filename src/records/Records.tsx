import { router } from 'expo-router';
import { useAccounts, useGroups, useSubjectRecords, type AccountRole } from 'lms-client';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import { Select } from '@/ui/choice';
import { Tabs } from '@/ui/Tabs';
import { RecordList } from './RecordList';
import { describeAccount, describeRecord, ROLES } from './values';

const PARTS = { accounts: 'Пользователи', groups: 'Группы', subjects: 'Предметы' };
type Part = keyof typeof PARTS;

/** Учётные данные: пользователи, группы и реестр предметов (Ф-22 – Ф-24 ТЗ). */
export function Records() {
  const [part, setPart] = useState<Part>('accounts');
  const tabs = <Tabs options={PARTS} selected={part} onSelect={setPart} />;
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      {part === 'accounts' && <Accounts tabs={tabs} />}
      {part === 'groups' && <Groups tabs={tabs} />}
      {part === 'subjects' && <SubjectRecords tabs={tabs} />}
    </KeyboardAvoidingView>
  );
}

function Accounts({ tabs }: { tabs: ReactNode }) {
  const [role, setRole] = useState<AccountRole>('ROLE_STUDENT');
  return (
    <RecordList
      query={useAccounts(role)}
      toItem={(account) => ({
        id: account.id,
        title: account.fullName,
        note: describeAccount(account),
        search: `${account.fullName} ${account.email}`,
      })}
      header={
        <>
          {tabs}
          <Select
            label="Роль"
            options={Object.entries(ROLES).map(([id, { many }]) => ({ id, text: many }))}
            selected={role}
            onSelect={(id) => setRole(id as AccountRole)}
          />
        </>
      }
      searchLabel="Найти по ФИО или почте"
      empty="Таких учётных записей пока нет."
      addTitle="Добавить пользователя"
      onAdd={() => router.push({ pathname: '/account/new', params: { role } })}
      onOpen={({ id }) => router.push({ pathname: '/account/[id]', params: { id } })}
    />
  );
}

function Groups({ tabs }: { tabs: ReactNode }) {
  return (
    <RecordList
      query={useGroups()}
      toItem={({ id, name, studentCount }) => ({ id, title: name, note: `студентов: ${studentCount}`, search: name })}
      header={tabs}
      searchLabel="Найти по названию"
      empty="Групп пока нет."
      addTitle="Добавить группу"
      onAdd={() => router.push('/group/new')}
      onOpen={({ id }) => router.push({ pathname: '/group/[id]', params: { id } })}
    />
  );
}

function SubjectRecords({ tabs }: { tabs: ReactNode }) {
  return (
    <RecordList
      query={useSubjectRecords()}
      toItem={(subject) => ({
        id: subject.id,
        title: subject.title,
        note: describeRecord(subject),
        search: subject.title,
      })}
      header={tabs}
      searchLabel="Найти по названию"
      empty="Предметов пока нет."
      addTitle="Добавить предмет"
      onAdd={() => router.push('/subject-record/new')}
      onOpen={({ id }) => router.push({ pathname: '/subject-record/[id]', params: { id } })}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
