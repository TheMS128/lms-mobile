import { useDeadlines, useSubjects } from 'lms-client';
import { useCallback } from 'react';
import { Text } from 'react-native';
import { textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';
import { DeadlineList } from './DeadlineList';
import { SubjectList } from './SubjectList';

export function StudentHome() {
  return (
    <QueryScreen query={useHome()}>
      {({ deadlines, subjects }) => (
        <>
          <Text accessibilityRole="header" style={textStyles.heading}>
            Ближайшие сроки
          </Text>
          <DeadlineList deadlines={deadlines} />
          <Text accessibilityRole="header" style={textStyles.heading}>
            Предметы
          </Text>
          <SubjectList subjects={subjects} />
        </>
      )}
    </QueryScreen>
  );
}

/** Сроки и предметы загружаются и обновляются вместе, как данные одного экрана. */
function useHome() {
  const deadlines = useDeadlines();
  const subjects = useSubjects();
  const { refetch: refetchDeadlines } = deadlines;
  const { refetch: refetchSubjects } = subjects;
  return {
    data: deadlines.data && subjects.data && { deadlines: deadlines.data, subjects: subjects.data },
    error: deadlines.error ?? subjects.error,
    isFetching: deadlines.isFetching || subjects.isFetching,
    refetch: useCallback(
      () => Promise.all([refetchDeadlines(), refetchSubjects()]),
      [refetchDeadlines, refetchSubjects],
    ),
  };
}
