import { router, useLocalSearchParams } from 'expo-router';
import { ASSESSMENT_TYPES, useGradebook } from 'lms-client';
import { Text } from 'react-native';
import { describeGrade, describeState } from '@/gradebook/entries';
import { StudentsByGroup } from '@/gradebook/StudentsByGroup';
import { Row, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Электронная ведомость предмета. */
export default function GradebookScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  return (
    <QueryScreen query={useGradebook(id)}>
      {({ subjectTitle, assessmentType, students }) => (
        <>
          <Text accessibilityRole="header" style={textStyles.heading}>
            {subjectTitle}
          </Text>
          <Text style={textStyles.note}>Форма аттестации: {ASSESSMENT_TYPES[assessmentType].toLowerCase()}</Text>
          {students.length === 0 && (
            <Text style={textStyles.body}>Студентов нет: на предмет не назначена группа или она пуста.</Text>
          )}
          <StudentsByGroup students={students}>
            {(entry) => (
              <Row
                title={entry.studentName}
                note={[entry.groupName, describeGrade(entry), describeState(entry)].join(' · ')}
                onPress={() =>
                  router.push({ pathname: '/gradebook/[id]/[student]', params: { id, student: entry.studentId } })
                }
              />
            )}
          </StudentsByGroup>
        </>
      )}
    </QueryScreen>
  );
}
