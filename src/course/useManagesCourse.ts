import { useSession } from 'lms-client';

/** Управляют курсом преподаватель и администратор. Чужие предметы преподавателю сервер не показывает. */
export function useManagesCourse() {
  const role = useSession().data?.role;
  return role === 'ROLE_TEACHER' || role === 'ROLE_ADMIN';
}
