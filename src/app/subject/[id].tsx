import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCourse } from 'lms-client';
import { Text } from 'react-native';
import { CourseSection } from '@/course/CourseSection';
import { GradeCard } from '@/course/GradeCard';
import { useManagesCourse } from '@/course/useManagesCourse';
import { Button, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

export default function Subject() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const query = useCourse(id);
  const manages = useManagesCourse();
  return (
    <>
      <Stack.Screen options={{ title: query.data?.title ?? 'Предмет' }} />
      <QueryScreen query={query}>
        {(course) => (
          <>
            {course.description ? <Text style={textStyles.body}>{course.description}</Text> : null}
            {course.grade && <GradeCard subjectId={id} grade={course.grade} />}
            {manages && (
              <>
                <Button
                  title="Статистика"
                  secondary
                  onPress={() => router.push({ pathname: '/course-statistics/[id]', params: { id } })}
                />
                <Button
                  title="Ведомость"
                  secondary
                  onPress={() => router.push({ pathname: '/gradebook/[id]', params: { id } })}
                />
                <Button
                  title="Публикация и группы"
                  secondary
                  onPress={() => router.push({ pathname: '/subject-access/[id]', params: { id } })}
                />
                <Button
                  title="Добавить лекцию"
                  secondary
                  onPress={() => router.push({ pathname: '/lecture/new', params: { subjectId: id } })}
                />
                <Button
                  title="Добавить тест"
                  secondary
                  onPress={() => router.push({ pathname: '/test/new', params: { subjectId: id } })}
                />
                <Button
                  title="Добавить практическую работу"
                  secondary
                  onPress={() => router.push({ pathname: '/lab/new', params: { subjectId: id } })}
                />
              </>
            )}
            {course.sections.length === 0 && <Text style={textStyles.body}>Материалов пока нет.</Text>}
            {course.sections.map((section) => (
              <CourseSection key={section.id} subjectId={id} section={section} />
            ))}
          </>
        )}
      </QueryScreen>
    </>
  );
}
