import { ApiError, useSubmitAttempt, type Answer, type Attempt } from 'lms-client';
import { useEffect, useRef, useState } from 'react';
import { describeError } from '@/api/client';

const RETRY_DELAY = 5000;

type Options = { onFinished: () => void; onRefused: () => void };

/**
 * Завершает попытку. Без связи отправка повторяется сама, пока экран открыт (п. 4.4.3 ТЗ),
 * ответы за это время не меняются.
 */
export function useFinish(attempt: Attempt, { onFinished, onRefused }: Options) {
  const submit = useSubmitAttempt(attempt);
  const [state, setState] = useState<{ sending: boolean; offline?: boolean; refusal?: string }>({ sending: false });
  // Кнопка и таймер могут сработать до перерисовки, поэтому одного состояния мало.
  const started = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function send(answers: Answer[]) {
    submit.mutate(answers, {
      onSuccess: onFinished,
      onError: (error) => {
        if (error instanceof ApiError && error.status < 500) {
          started.current = false;
          setState({ sending: false, refusal: describeError(error) });
          onRefused();
        } else {
          setState({ sending: true, offline: true });
          timer.current = setTimeout(() => send(answers), RETRY_DELAY);
        }
      },
    });
  }

  return {
    sending: state.sending,
    offline: state.sending && (state.offline || submit.failureReason !== null),
    refusal: state.refusal,
    finish(answers: Answer[]) {
      if (!started.current) {
        started.current = true;
        setState({ sending: true });
        send(answers);
      }
    },
  };
}
