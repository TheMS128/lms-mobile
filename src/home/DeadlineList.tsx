import { router } from 'expo-router';
import type { Deadline } from 'lms-client';
import { Text } from 'react-native';
import { Row, textStyles } from '@/ui/controls';
import { describeDeadline } from './notes';

/** Невыполненные задания на две недели вперёд, их отбирает сервер (п. 4.2.2 ТЗ). */
export function DeadlineList({ deadlines }: { deadlines: Deadline[] }) {
  if (deadlines.length === 0) {
    return <Text style={textStyles.body}>В ближайшие две недели сдавать нечего.</Text>;
  }
  return deadlines.map((task) => (
    <Row
      key={`${task.kind}-${task.id}`}
      title={task.title}
      note={describeDeadline(task)}
      onPress={() =>
        router.push({ pathname: task.kind === 'TEST' ? '/test/[id]' : '/lab/[id]', params: { id: task.id } })
      }
    />
  ));
}
