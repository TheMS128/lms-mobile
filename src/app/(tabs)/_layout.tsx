import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import { useSession } from 'lms-client';
import type { ComponentProps } from 'react';

import type { ColorValue } from 'react-native';
import { colors } from '@/ui/theme';

const icon = (name: ComponentProps<typeof MaterialIcons>['name']) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <MaterialIcons name={name} color={color as string} size={size} />;
  };

/** Состав разделов зависит от роли (п. 4.2.1 ТЗ). */
export default function TabsLayout() {
  const role = useSession().data?.role;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerTintColor: colors.text,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={
          role === 'ROLE_DEANERY'
            ? { title: 'Отчёты', tabBarIcon: icon('assessment') }
            : { title: 'Предметы', tabBarIcon: icon('school') }
        }
      />
      <Tabs.Screen
        name="reports"
        options={{ title: 'Отчёты', tabBarIcon: icon('assessment'), href: role === 'ROLE_ADMIN' ? undefined : null }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: 'Учётные данные',
          // Полное название не помещается в нижнее меню.
          tabBarLabel: 'Данные',
          tabBarAccessibilityLabel: 'Учётные данные',
          tabBarIcon: icon('group'),
          href: role === 'ROLE_ADMIN' ? undefined : null,
        }}
      />
      <Tabs.Screen name="guide" options={{ title: 'Справка', tabBarIcon: icon('help-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Профиль', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
