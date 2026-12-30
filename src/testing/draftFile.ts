import { File, Paths } from 'expo-file-system';
import type { DraftStorage } from './drafts';

/** Файл черновиков попытки во внутренней памяти приложения, другим приложениям он недоступен. */
export function draftFile(attemptId: number): DraftStorage {
  const file = new File(Paths.document, `attempt-${attemptId}.json`);
  return {
    read: () => (file.exists ? file.textSync() : null),
    write: (text) => file.writeSync(text),
    clear: () => {
      if (file.exists) {
        file.delete();
      }
    },
  };
}
