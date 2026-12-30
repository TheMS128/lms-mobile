import { useLocalSearchParams } from 'expo-router';
import { formatDateTime, useLab } from 'lms-client';
import { Text } from 'react-native';
import { labFilePath } from '@/api/download';
import { SubmitForm } from '@/lab/SubmitForm';
import { Versions } from '@/lab/Versions';
import { Card, textStyles } from '@/ui/controls';
import { FileLink } from '@/ui/FileLink';
import { QueryScreen } from '@/ui/QueryScreen';

export default function LabScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  return (
    <QueryScreen query={useLab(id)}>
      {(lab) => (
        <>
          <Card>
            <Text accessibilityRole="header" style={textStyles.heading}>
              {lab.title}
              {lab.hidden && ' (скрыта)'}
            </Text>
            <Text style={textStyles.note}>{lab.subjectTitle}</Text>
            <Text style={textStyles.note}>
              {lab.mandatory ? 'Обязательная' : 'Дополнительная'} · до {lab.maxScore} б. ·{' '}
              {lab.deadline ? `срок: ${formatDateTime(lab.deadline)}` : 'без срока сдачи'}
            </Text>
            {lab.description && <Text style={textStyles.body}>{lab.description}</Text>}
            {lab.attachments.map((file) => (
              <FileLink key={file.id} name={file.name} path={labFilePath(lab.id, file.id)} />
            ))}
          </Card>
          <Card>
            <Text accessibilityRole="header" style={textStyles.heading}>
              Ваше решение
            </Text>
            <Versions versions={lab.versions} score={lab.score} maxScore={lab.maxScore} />
          </Card>
          {lab.canSubmit ? (
            <SubmitForm lab={lab} />
          ) : (
            <Text style={textStyles.note}>Работа оценена, новую версию отправить нельзя.</Text>
          )}
        </>
      )}
    </QueryScreen>
  );
}
