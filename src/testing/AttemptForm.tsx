import {
  ApiError,
  createAutosave,
  formatTimeLeft,
  initialAnswer,
  isAnswered,
  useCountdown,
  useLms,
  type Answer,
  type Attempt,
  type SaveStatus,
} from 'lms-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, textStyles } from '@/ui/controls';
import { colors } from '@/ui/theme';
import { draftFile } from './draftFile';
import { createDrafts } from './drafts';
import { QuestionCard } from './QuestionCard';
import { useFinish } from './useFinish';
import { useTimed } from './useTimed';

/** Пока тест открыт, сеанс продлевается (п. 4.4.7 ТЗ). */
const PING_INTERVAL = 5 * 60 * 1000;
const MINUTE = 60;
/** В отличие от браузера, на телефоне неотправленные ответы не пропадут. */
const OFFLINE: SaveStatus = { text: 'Нет связи. Ответы сохранены на телефоне.', problem: true };

type Props = { attempt: Attempt; onFinished: () => void };

export function AttemptForm({ attempt, onFinished }: Props) {
  const lms = useLms();
  const timed = useTimed();
  const [drafts] = useState(() => createDrafts(draftFile(attempt.id)));
  const [answers, setAnswers] = useState(() => attempt.questions.map((item) => drafts.restore(initialAnswer(item))));
  const [status, setStatus] = useState<SaveStatus>({ text: 'Ответы сохраняются автоматически' });
  const [timeOver, setTimeOver] = useState(false);

  const open = useRef(true);
  const leave = () => {
    drafts.clear();
    // Поздний ответ сервера не должен уводить с другого экрана.
    if (open.current) {
      open.current = false;
      onFinished();
    }
  };

  // eslint-disable-next-line react-hooks/refs -- leave вызывается после ответа сервера, а не при отрисовке.
  const [autosave] = useState(() => {
    let offline = false;
    return createAutosave(
      async (changed, leaving) => {
        try {
          await lms.saveAnswers(attempt.id, changed, leaving);
          drafts.delivered(changed);
        } catch (error) {
          offline = !(error instanceof ApiError);
          // Попытку завершили в другом клиенте или закрыл сервер.
          if (error instanceof ApiError && error.status === 409) {
            leave();
          }
          throw error;
        }
      },
      (next) => setStatus(next.problem && offline ? OFFLINE : next),
    );
  });
  const { finish, sending, offline, refusal } = useFinish(attempt, {
    onFinished: leave,
    onRefused: autosave.resume,
  });

  useEffect(() => {
    open.current = true;
    drafts.unsent().forEach(autosave.change);
    const ping = setInterval(() => {
      if (AppState.currentState === 'active') {
        autosave.ping();
      }
    }, PING_INTERVAL);
    const hide = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        autosave.leave();
      }
    });
    return () => {
      open.current = false;
      clearInterval(ping);
      hide.remove();
      autosave.leave();
    };
  }, [autosave, drafts]);

  const change = useCallback(
    (answer: Answer) => {
      setAnswers((current) => current.map((other) => (other.answerId === answer.answerId ? answer : other)));
      drafts.keep(answer);
      autosave.change(answer);
    },
    [autosave, drafts],
  );

  const submit = () => {
    autosave.pause();
    finish(answers);
  };

  const confirm = () => {
    const missing = attempt.questions.flatMap((item, index) => (isAnswered(item, answers[index]!) ? [] : [index + 1]));
    Alert.alert(
      'Завершить тест?',
      [missing.length > 0 && `Нет полного ответа на вопросы: ${missing.join(', ')}.`, 'Изменить ответы будет нельзя.']
        .filter(Boolean)
        .join('\n\n'),
      [
        { text: 'Вернуться к вопросам', style: 'cancel' },
        { text: 'Завершить', onPress: submit },
      ],
    );
  };

  const locked = sending || timeOver;
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={styles.bar}>
        {timed && attempt.secondsLeft !== null && (
          <Timer
            secondsLeft={attempt.secondsLeft}
            onEnd={() => {
              setTimeOver(true);
              submit();
            }}
          />
        )}
        <Text accessibilityLiveRegion="polite" style={status.problem ? textStyles.error : textStyles.note}>
          {status.text}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {attempt.questions.map((question, index) => (
          <QuestionCard
            key={question.answerId}
            number={index + 1}
            question={question}
            answer={answers[index]!}
            disabled={locked}
            onChange={change}
          />
        ))}
        <View accessibilityLiveRegion="polite" style={styles.messages}>
          {timeOver && <Text style={textStyles.body}>Время вышло, ответы отправляются на проверку.</Text>}
          {offline && (
            <Text style={textStyles.error}>
              Нет связи с сервером. Ответы сохранены на телефоне и отправятся, когда связь появится. Не закрывайте тест.
            </Text>
          )}
          {refusal && <Text style={textStyles.error}>Тест не отправлен. {refusal}</Text>}
        </View>
        <Button title="Завершить тест" busy={sending} onPress={timeOver ? submit : confirm} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Timer({ secondsLeft, onEnd }: { secondsLeft: number; onEnd: () => void }) {
  const left = useCountdown(secondsLeft, onEnd);
  return (
    <Text accessibilityRole="timer" style={[styles.timer, left < MINUTE && styles.ending]}>
      Осталось {formatTimeLeft(left)}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  timer: { fontSize: 20, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  ending: { color: colors.error },
  page: { padding: 16, paddingBottom: 32, gap: 12 },
  messages: { gap: 8 },
});
