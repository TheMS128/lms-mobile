import type { DocumentPickerAsset } from 'expo-document-picker';

/** Память устройства: путь и содержимое. Хранится между запусками приложения внутри одного теста. */
export const storage = new Map<string, string>();

/** Файлы, которые «выберет» пользователь в системном окне. */
export let picked: DocumentPickerAsset[] = [];
export const pick = (...files: { name: string; size?: number }[]) => {
  picked = files.map(({ name, size = 10 }) => ({ name, size, uri: `file:///picked/${name}`, lastModified: 0 }));
};

/** Файлы, переданные другим приложениям. */
export const shared: string[] = [];

const join = (parts: (string | { uri: string })[]) =>
  parts.map((part) => (typeof part === 'string' ? part : part.uri)).join('/');

/** Файлы expo-file-system в памяти: только то, чем пользуется приложение. */
export class File {
  uri: string;
  size = 10;

  constructor(...parts: (string | { uri: string })[]) {
    this.uri = join(parts);
  }

  get exists() {
    return storage.has(this.uri);
  }

  textSync() {
    return storage.get(this.uri) ?? '';
  }

  writeSync(text: string) {
    storage.set(this.uri, text);
  }

  async write(data: ArrayBuffer) {
    storage.set(this.uri, `${data.byteLength}`);
  }

  delete() {
    storage.delete(this.uri);
  }

  static async downloadFileAsync(url: string, target: File) {
    storage.set(target.uri, url);
    return target;
  }
}

export class Directory {
  uri: string;
  exists = false;

  constructor(...parts: (string | { uri: string })[]) {
    this.uri = join(parts);
  }

  create() {}

  delete() {}
}

export const Paths = { cache: 'file:///cache', document: 'file:///document' };

export function resetFiles() {
  storage.clear();
  shared.length = 0;
  picked = [];
}
