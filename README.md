# LMS Mobile

Мобильный клиент системы управления обучением: React Native, Expo SDK 58, TypeScript.

## Запуск

Нужны Node.js 24, эмулятор или телефон Android и сервер LMS на `localhost:8080`.

```bash
npm install
npm run ports     # пробросить порты сервера и Metro на устройство, adb должен быть в PATH
npm run android
```

После перезапуска эмулятора порты нужно пробросить снова. Другой адрес сервера задаёт переменная
`EXPO_PUBLIC_API_URL`. Развёрнутый сервер должен работать по HTTPS.

## Проверка

```bash
npm run check   # типы
npm test        # модульные тесты
```

## Общая библиотека

Запросы к API, типы, логика тестов и форматирование лежат в [lms-client](https://github.com/TheMS128/lms-client), общей
с веб-версией. Она ставится архивом из релиза. Чтобы обновить её, поставьте архив новой версии:

```bash
npm install https://github.com/TheMS128/lms-client/releases/download/v0.5.0/lms-client-0.5.0.tgz
```

## Структура

| Каталог | Назначение |
|---|---|
| `src/app` | экраны (Expo Router) |
| `src/api` | настройка lms-client, вход по токену, передача файлов |
| `src/home` | главный экран: сроки и предметы |
| `src/course` | содержимое предмета |
| `src/statistics` | показатели студента и предмета |
| `src/testing` | прохождение теста |
| `src/lab` | сдача практической работы |
| `src/review` | проверка решений преподавателем |
| `src/help` | руководство пользователя в Markdown |
| `src/ui` | общие компоненты и цвета |
