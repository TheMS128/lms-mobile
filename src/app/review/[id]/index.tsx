import { router, useLocalSearchParams } from 'expo-router';
import { formatDateTime, formatScore, useLabReview, type LabReview, type Submission } from 'lms-client';
import { useState } from 'react';
import { Text } from 'react-native';
import { filterSubmissions, FILTERS, type Filter } from '@/review/submissions';
import { Select } from '@/ui/choice';
import { Row, textStyles } from '@/ui/controls';
import { QueryScreen } from '@/ui/QueryScreen';

/** Решения студентов по одной практической работе. */
export default function ReviewScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  return <QueryScreen query={useLabReview(id)}>{(lab) => <Submissions lab={lab} />}</QueryScreen>;
}

function Submissions({ lab }: { lab: LabReview }) {
  const [filter, setFilter] = useState<Filter>('unchecked');
  const shown = filterSubmissions(lab.submissions, filter);
  return (
    <>
      <Text accessibilityRole="header" style={textStyles.heading}>
        {lab.title}
      </Text>
      {lab.submissions.length === 0 ? (
        <Text style={textStyles.body}>Пока никто не сдал работу.</Text>
      ) : (
        <>
          <Select
            label="Показать решения"
            options={(Object.keys(FILTERS) as Filter[]).map((id) => ({
              id,
              text: `${FILTERS[id]} (${filterSubmissions(lab.submissions, id).length})`,
            }))}
            selected={filter}
            onSelect={(id) => setFilter(id as Filter)}
          />
          {shown.length === 0 && <Text style={textStyles.body}>Таких решений нет.</Text>}
          {shown.map((submission) => (
            <Row
              key={submission.id}
              title={submission.studentName}
              note={describe(submission, lab.maxScore)}
              onPress={() =>
                router.push({
                  pathname: '/review/[id]/[submission]',
                  params: { id: lab.id, submission: submission.id },
                })
              }
            />
          ))}
        </>
      )}
    </>
  );
}

function describe({ groupName, versions: [latest, ...previous] }: Submission, maxScore: number) {
  if (!latest) {
    return groupName ?? 'Без группы';
  }
  const regraded = latest.score === null && previous.some(({ score }) => score !== null);
  return [
    groupName ?? 'Без группы',
    formatDateTime(latest.submissionTime),
    latest.late && 'сдано с опозданием',
    regraded && 'новая версия после оценки',
    latest.score === null ? 'не проверено' : `${formatScore(latest.score)} из ${maxScore}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
