import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Choice, Mark } from '@/ui/choice';
import { Button, Field, Input, textStyles } from '@/ui/controls';
import { colors, TOUCH } from '@/ui/theme';
import { markOption, type QuestionValues } from './questionValues';

type Props = { values: QuestionValues; disabled: boolean; onChange: (change: Partial<QuestionValues>) => void };

/** Верный ответ: набор полей зависит от вида вопроса. */
export function AnswerFields(props: Props) {
  const { values, disabled, onChange } = props;

  const area = (name: 'acceptedAnswers' | 'orderedItems' | 'gapText' | 'referenceAnswer', label: string) => (
    <Field
      label={label}
      value={values[name] ?? ''}
      onChangeText={(text) => onChange({ [name]: text })}
      editable={!disabled}
      autoComplete="off"
      multiline
    />
  );
  const flag = (name: 'partialCredit' | 'caseSensitive' | 'forgiveTypos', label: string) => (
    <Choice
      kind="checkbox"
      label={label}
      checked={values[name]}
      disabled={disabled}
      onPress={() => onChange({ [name]: !values[name] })}
    />
  );
  const partialCredit = (rule: string) => (
    <>
      {flag('partialCredit', 'Начислять часть баллов за неполный ответ')}
      {values.partialCredit && <Hint>{rule}</Hint>}
    </>
  );
  const spelling = (
    <>
      {flag('caseSensitive', 'Учитывать регистр букв')}
      {flag('forgiveTypos', 'Прощать опечатки')}
      {values.forgiveTypos && (
        <Hint>
          Одна ошибка в слове из 5–8 букв, две — в более длинном. Не включайте, если неверный ответ похож на верный:
          «синхронный» и «асинхронный».
        </Hint>
      )}
    </>
  );

  switch (values.type) {
    case 'SINGLE':
      return <Options {...props} />;
    case 'MULTIPLE':
      return (
        <>
          <Options {...props} />
          {partialCredit('Каждый лишний вариант отменяет один верный.')}
        </>
      );
    case 'TRUE_FALSE':
      return (
        <View>
          <Text style={textStyles.title}>Утверждение в тексте вопроса</Text>
          {[true, false].map((correctAnswer) => (
            <Choice
              key={String(correctAnswer)}
              kind="radio"
              label={correctAnswer ? 'Верно' : 'Неверно'}
              checked={values.correctAnswer === correctAnswer}
              disabled={disabled}
              onPress={() => onChange({ correctAnswer })}
            />
          ))}
        </View>
      );
    case 'SHORT_ANSWER':
      return (
        <>
          {area('acceptedAnswers', 'Допустимые ответы')}
          <Hint>Каждый вариант с новой строки. Лишние пробелы и разница между «е» и «ё» не учитываются.</Hint>
          {spelling}
        </>
      );
    case 'NUMERIC':
      return (
        <>
          <Field
            label="Верный ответ"
            value={values.numericValue ?? ''}
            onChangeText={(numericValue) => onChange({ numericValue })}
            editable={!disabled}
            keyboardType="numbers-and-punctuation"
            autoComplete="off"
          />
          <Field
            label="Допустимое отклонение"
            value={values.numericTolerance ?? ''}
            onChangeText={(numericTolerance) => onChange({ numericTolerance })}
            editable={!disabled}
            placeholder="0"
            keyboardType="numbers-and-punctuation"
            autoComplete="off"
          />
          <Hint>Ответ 3,14 с отклонением 0,01 примет числа от 3,13 до 3,15.</Hint>
        </>
      );
    case 'MATCHING':
      return (
        <>
          <Pairs {...props} />
          {partialCredit('Баллы делятся поровну между парами.')}
        </>
      );
    case 'ORDERING':
      return (
        <>
          {area('orderedItems', 'Элементы в верном порядке')}
          <Hint>Каждый элемент с новой строки, минимум три. Студент увидит их перемешанными.</Hint>
          {partialCredit('Засчитывается каждый элемент, стоящий на своём месте.')}
        </>
      );
    case 'GAP_FILL':
      return (
        <>
          {area('gapText', 'Текст с пропусками')}
          <Hint>
            Верный ответ заключите в двойные скобки: Протокол [[TCP]]. Несколько допустимых ответов разделите чертой:
            [[транспортный|четвёртый]] уровень.
          </Hint>
          {partialCredit('Баллы делятся поровну между пропусками.')}
          {spelling}
        </>
      );
    case 'OPEN':
      return (
        <>
          {area('referenceAnswer', 'Эталонный ответ')}
          <Hint>ИИ сравнит смысл ответа студента с эталоном и выставит балл.</Hint>
        </>
      );
  }
}

function Options({ values, disabled, onChange }: Props) {
  const { type, options } = values;
  return (
    <>
      <Text accessibilityRole="header" style={textStyles.title}>
        Варианты ответа
      </Text>
      <Hint>{type === 'SINGLE' ? 'Отметьте верный вариант.' : 'Отметьте все верные варианты.'}</Hint>
      {options.map((option, index) => (
        <Line
          key={index}
          name={`вариант ${index + 1}`}
          disabled={disabled}
          onRemove={() => onChange({ options: options.filter((_, other) => other !== index) })}
        >
          <Mark
            kind={type === 'SINGLE' ? 'radio' : 'checkbox'}
            label={`Вариант ${index + 1} верный`}
            checked={option.correct}
            disabled={disabled}
            onPress={() => onChange({ options: markOption(values, index) })}
          />
          <Input
            accessibilityLabel={`Вариант ${index + 1}`}
            value={option.text ?? ''}
            onChangeText={(text) => onChange({ options: replace(options, index, { ...option, text }) })}
            editable={!disabled}
            style={styles.input}
          />
        </Line>
      ))}
      <Button
        title="Добавить вариант"
        secondary
        disabled={disabled}
        onPress={() => onChange({ options: [...options, { text: '', correct: false }] })}
      />
    </>
  );
}

function Pairs({ values: { pairs }, disabled, onChange }: Props) {
  return (
    <>
      <Text accessibilityRole="header" style={textStyles.title}>
        Пары
      </Text>
      <Hint>Чтобы добавить лишний вариант, оставьте элемент пустым и заполните только соответствие.</Hint>
      {pairs.map((pair, index) => (
        <Line
          key={index}
          name={`пару ${index + 1}`}
          disabled={disabled}
          onRemove={() => onChange({ pairs: pairs.filter((_, other) => other !== index) })}
        >
          <View style={[styles.input, styles.pair]}>
            <Input
              accessibilityLabel={`Элемент ${index + 1}`}
              placeholder="Элемент"
              value={pair.left ?? ''}
              onChangeText={(left) => onChange({ pairs: replace(pairs, index, { ...pair, left }) })}
              editable={!disabled}
            />
            <Input
              accessibilityLabel={`Соответствие ${index + 1}`}
              placeholder="Соответствие"
              value={pair.right ?? ''}
              onChangeText={(right) => onChange({ pairs: replace(pairs, index, { ...pair, right }) })}
              editable={!disabled}
            />
          </View>
        </Line>
      ))}
      <Button
        title="Добавить пару"
        secondary
        disabled={disabled}
        onPress={() => onChange({ pairs: [...pairs, { left: '', right: '' }] })}
      />
    </>
  );
}

type LineProps = { name: string; disabled: boolean; onRemove: () => void; children: ReactNode };

/** Строка списка с кнопкой удаления. */
function Line({ name, disabled, onRemove, children }: LineProps) {
  return (
    <View style={styles.line}>
      {children}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Убрать ${name}`}
        disabled={disabled}
        onPress={onRemove}
        style={[styles.remove, disabled && styles.disabled]}
      >
        <MaterialIcons name="close" size={22} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const Hint = ({ children }: { children: ReactNode }) => <Text style={textStyles.note}>{children}</Text>;

const replace = <T,>(items: T[], index: number, item: T) => items.map((old, other) => (other === index ? item : old));

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { flex: 1 },
  pair: { gap: 6 },
  remove: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
