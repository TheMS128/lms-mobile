/** Сколько записей показывать сразу: на весь вуз список открывался бы слишком долго. */
export const SHOWN = 20;

/** Ищет по словам: их можно вводить в любом порядке и не целиком. */
export function findByWords<T>(items: T[], search: string, textOf: (item: T) => string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const text = textOf(item).toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
