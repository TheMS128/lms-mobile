import { useSession, useSubjects } from 'lms-client';
import { StudentHome } from '@/home/StudentHome';
import { SubjectList } from '@/home/SubjectList';
import { Reports } from '@/reports/Reports';
import { LoadState } from '@/ui/LoadState';
import { QueryScreen } from '@/ui/QueryScreen';

/** Главный экран: студенту — сроки и предметы, деканату — отчёты, остальным — предметы (п. 4.2.1 ТЗ). */
export default function Home() {
  const session = useSession();
  if (!session.data) {
    return <LoadState query={session} />;
  }
  switch (session.data.role) {
    case 'ROLE_STUDENT':
      return <StudentHome />;
    case 'ROLE_DEANERY':
      return <Reports />;
    default:
      return <Subjects />;
  }
}

function Subjects() {
  return <QueryScreen query={useSubjects()}>{(subjects) => <SubjectList subjects={subjects} />}</QueryScreen>;
}
