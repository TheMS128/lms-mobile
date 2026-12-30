/**
 * Адрес сервера. По умолчанию — сервер на компьютере разработчика: его порт на эмулятор
 * или телефон пробрасывает `npm run ports`.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080';
