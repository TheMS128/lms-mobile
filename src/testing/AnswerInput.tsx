import type { Answer, Question } from 'lms-client';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Choice, Select } from '@/ui/choice';
import { Field, textStyles } from '@/ui/controls';
import { colors, TOUCH } from '@/ui/theme';

type Props = {
  question: Question;
  answer: Answer;
  disabled: boolean;
  onChange: (changes: Partial<Answer>) => void;
};

/** Поле ответа для вида вопроса. Перебор полный: для нового вида код не соберётся, пока поля для него нет. */
export function AnswerInput(props: Props) {
  const { question, answer, disabled, onChange } = props;

  switch (question.type) {
    case 'SINGLE':
      return question.options.map(({ id, text }) => (
        <Choice
          key={id}
          kind="radio"
          label={text}
          checked={answer.selectedOptionIds.includes(id)}
          disabled={disabled}
          onPress={() => onChange({ selectedOptionIds: [id] })}
        />
      ));
    case 'MULTIPLE':
      return question.options.map(({ id, text }) => {
        const checked = answer.selectedOptionIds.includes(id);
        return (
          <Choice
            key={id}
            kind="checkbox"
            label={text}
            checked={checked}
            disabled={disabled}
            onPress={() =>
              onChange({
                selectedOptionIds: checked
                  ? answer.selectedOptionIds.filter((other) => other !== id)
                  : [...answer.selectedOptionIds, id],
              })
            }
          />
        );
      });
    case 'TRUE_FALSE':
      return ['true', 'false'].map((value) => (
        <Choice
          key={value}
          kind="radio"
          label={value === 'true' ? 'Верно' : 'Неверно'}
          checked={answer.text === value}
          disabled={disabled}
          onPress={() => onChange({ text: value })}
        />
      ));
    case 'SHORT_ANSWER':
    case 'NUMERIC':
    case 'OPEN':
      return (
        <Field
          label="Ваш ответ"
          value={answer.text ?? ''}
          onChangeText={(text) => onChange({ text })}
          editable={!disabled}
          autoComplete="off"
          keyboardType={question.type === 'NUMERIC' ? 'numeric' : 'default'}
          multiline={question.type === 'OPEN'}
        />
      );
    case 'MATCHING':
      return question.items.map((item) => (
        <Select
          key={item.id}
          label={item.text}
          options={question.options}
          selected={answer.pairs[item.id]}
          disabled={disabled}
          onSelect={(id) => onChange({ pairs: { ...answer.pairs, [item.id]: id } })}
        />
      ));
    case 'ORDERING':
      return <Ordering {...props} />;
    case 'GAP_FILL':
      return (
        <>
          <Text style={textStyles.body}>
            {question.fragments.map((fragment, index) => (
              <Text key={index}>
                {fragment}
                {index < answer.gaps.length && <Text style={styles.gap}>[{index + 1}]</Text>}
              </Text>
            ))}
          </Text>
          {answer.gaps.map((gap, index) => (
            <Field
              key={index}
              label={`Пропуск ${index + 1}`}
              value={gap}
              onChangeText={(text) => onChange({ gaps: answer.gaps.map((other, i) => (i === index ? text : other)) })}
              editable={!disabled}
              autoComplete="off"
            />
          ))}
        </>
      );
    default:
      return question.type satisfies never;
  }
}

function Ordering({ question, answer, disabled, onChange }: Props) {
  const ids = answer.selectedOptionIds;
  const texts = new Map(question.options.map(({ id, text }) => [id, text]));

  const swap = (index: number, other: number) => {
    const moved = [...ids];
    [moved[index], moved[other]] = [ids[other]!, ids[index]!];
    onChange({ selectedOptionIds: moved });
  };

  return ids.map((id, index) => (
    <View key={id} style={styles.ordered}>
      <Text style={[textStyles.body, styles.orderedText]}>
        {index + 1}. {texts.get(id)}
      </Text>
      <Arrow
        title="↑"
        label={`Поднять: ${texts.get(id)}`}
        disabled={disabled || index === 0}
        onPress={() => swap(index, index - 1)}
      />
      <Arrow
        title="↓"
        label={`Опустить: ${texts.get(id)}`}
        disabled={disabled || index === ids.length - 1}
        onPress={() => swap(index, index + 1)}
      />
    </View>
  ));
}

function Arrow(props: { title: string; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={({ pressed }) => [styles.arrow, (props.disabled || pressed) && styles.inactive]}
    >
      <Text style={styles.arrowText}>{props.title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gap: { fontWeight: '700', color: colors.primary },
  ordered: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  orderedText: { flex: 1 },
  arrow: {
    width: TOUCH,
    height: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  arrowText: { fontSize: 20, color: colors.primary },
  inactive: { opacity: 0.4 },
});
