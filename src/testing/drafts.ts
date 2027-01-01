import type { Answer } from 'lms-client';

/** Место на устройстве, где лежат черновики одной попытки. */
export type DraftStorage = { read: () => string | null; write: (text: string) => void; clear: () => void };

export type Drafts = ReturnType<typeof createDrafts>;

/**
 * Хранит на устройстве ответы, которые ещё не дошли до сервера: они переживают потерю связи,
 * закрытие приложения и перезагрузку (п. 4.4.8 ТЗ).
 */
export function createDrafts(storage: DraftStorage) {
  const unsent = new Map(parse(storage.read()).map((answer) => [answer.answerId, answer]));

  function store() {
    try {
      if (unsent.size > 0) {
        storage.write(JSON.stringify([...unsent.values()]));
      } else {
        storage.clear();
      }
    } catch {
      // Память устройства может закончиться. Ответ всё равно уйдёт на сервер автосохранением.
    }
  }

  return {
    unsent: () => [...unsent.values()],
    /** Ответ с устройства новее сохранённого на сервере. */
    restore: (answer: Answer) => unsent.get(answer.answerId) ?? answer,
    keep(answer: Answer) {
      unsent.set(answer.answerId, answer);
      store();
    },
    /** Сервер принял ответы. Изменённые за время отправки остаются в черновиках. */
    delivered(answers: Answer[]) {
      answers
        .filter((answer) => unsent.get(answer.answerId) === answer)
        .forEach(({ answerId }) => unsent.delete(answerId));
      store();
    },
    clear() {
      unsent.clear();
      store();
    },
  };
}

/** Запись могла оборваться вместе с приложением, такой файл равносилен пустому. */
function parse(text: string | null): Answer[] {
  try {
    const answers: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(answers) ? answers : [];
  } catch {
    return [];
  }
}
