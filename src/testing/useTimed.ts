import { useSession } from 'lms-client';

/** Преподавателя и администратора время не ограничивает (п. 4.2.3 ТЗ). */
export function useTimed() {
  const role = useSession().data?.role;
  return role !== 'ROLE_TEACHER' && role !== 'ROLE_ADMIN';
}
