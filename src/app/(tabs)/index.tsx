import { useSession, useSubjects } from 'lms-client';
import { StudentHome } from '@/home/StudentHome';
import { SubjectList } from '@/home/SubjectList';
import { LoadState } from '@/ui/LoadState';
import { QueryScreen } from '@/ui/QueryScreen';

/** Главный экран: студенту — сроки и предметы, остальным — предметы (п. 4.2.1 ТЗ). */
export default function Home() {
  const session = useSession();
  if (!session.data) {
    return <LoadState query={session} />;
  }
  return session.data.role === 'ROLE_STUDENT' ? <StudentHome /> : <Subjects />;
}

function Subjects() {
  return <QueryScreen query={useSubjects()}>{(subjects) => <SubjectList subjects={subjects} />}</QueryScreen>;
}
