/** Целое число из поля ввода от 1 до max или undefined, если введено что-то другое. */
export function parseWhole(text: string, max: number) {
  const trimmed = text.trim();
  const value = Number(trimmed);
  return /^\d+$/.test(trimmed) && value >= 1 && value <= max ? value : undefined;
}
