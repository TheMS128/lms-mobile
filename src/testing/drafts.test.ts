import type { Answer } from 'lms-client';
import { createDrafts, type DraftStorage } from './drafts';

const answer = (answerId: number, text: string): Answer => ({
  answerId,
  text,
  selectedOptionIds: [],
  pairs: {},
  gaps: [],
});

/** Хранилище, которое переживает «перезапуск»: для него черновики создаются заново. */
function memory(content: string | null = null) {
  const storage: DraftStorage & { content: string | null } = {
    content,
    read: () => storage.content,
    write: (text) => {
      storage.content = text;
    },
    clear: () => {
      storage.content = null;
    },
  };
  return storage;
}

test('неотправленный ответ переживает перезапуск и важнее сохранённого на сервере', () => {
  const storage = memory();
  createDrafts(storage).keep(answer(1, 'с телефона'));

  const drafts = createDrafts(storage);

  expect(drafts.restore(answer(1, 'с сервера')).text).toBe('с телефона');
  expect(drafts.restore(answer(2, 'с сервера')).text).toBe('с сервера');
  expect(drafts.unsent()).toEqual([answer(1, 'с телефона')]);
});

test('принятые сервером ответы с устройства удаляются', () => {
  const storage = memory();
  const drafts = createDrafts(storage);
  const sent = answer(1, 'первый');
  drafts.keep(sent);

  drafts.delivered([sent]);

  expect(storage.content).toBeNull();
});

test('ответ, изменённый во время отправки, остаётся в черновиках', () => {
  const storage = memory();
  const drafts = createDrafts(storage);
  const sent = answer(1, 'первый');
  drafts.keep(sent);
  drafts.keep(answer(1, 'второй'));

  drafts.delivered([sent]);

  expect(createDrafts(storage).unsent()).toEqual([answer(1, 'второй')]);
});

test('после завершения попытки черновиков не остаётся', () => {
  const storage = memory();
  const drafts = createDrafts(storage);
  drafts.keep(answer(1, 'первый'));

  drafts.clear();

  expect(storage.content).toBeNull();
});

test.each(['[{"answerId":1', '{}', ''])('повреждённый файл не мешает открыть попытку: %p', (content) => {
  expect(createDrafts(memory(content)).unsent()).toEqual([]);
});

test('ошибка записи не прерывает ввод', () => {
  const full: DraftStorage = {
    ...memory(),
    write: () => {
      throw new Error('Нет места');
    },
  };
  const drafts = createDrafts(full);

  drafts.keep(answer(1, 'первый'));

  expect(drafts.unsent()).toHaveLength(1);
});
