import type { Answer, Question } from 'lms-client';
import { memo } from 'react';
import { Text } from 'react-native';
import { Card, textStyles } from '@/ui/controls';
import { AnswerInput } from './AnswerInput';

type Props = {
  number: number;
  question: Question;
  answer: Answer;
  disabled: boolean;
  onChange: (answer: Answer) => void;
};

const HINTS: Partial<Record<Question['type'], string>> = {
  MULTIPLE: 'можно выбрать несколько ответов',
  ORDERING: 'расставьте по порядку кнопками со стрелками',
  OPEN: 'ответ проверяет ИИ, отвечайте своими словами',
};

/** Вопрос теста. Ввод в одном вопросе не перерисовывает остальные. */
export const QuestionCard = memo(function QuestionCard({ number, question, answer, disabled, onChange }: Props) {
  return (
    <Card>
      <Text accessibilityRole="header" style={textStyles.title}>
        {number}. {question.text}
      </Text>
      <Text style={textStyles.note}>
        {[`${question.points} б.`, HINTS[question.type]].filter(Boolean).join(' · ')}
      </Text>
      <AnswerInput
        question={question}
        answer={answer}
        disabled={disabled}
        onChange={(changes) => onChange({ ...answer, ...changes })}
      />
    </Card>
  );
});
