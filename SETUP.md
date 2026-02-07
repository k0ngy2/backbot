# 🚀 Инструкция по запуску EatBot

## Шаг 1: Заполнить переменные окружения

Откройте файл `.env` в корне проекта и **ОБЯЗАТЕЛЬНО** замените `YOUR_PASSWORD_HERE` на реальный пароль вашей базы данных Supabase:

**Файл: `.env`**

```env
DATABASE_URL="postgresql://postgres.flklwxwlxzhzzxqzdvfs:YOUR_PASSWORD_HERE@aws-1-eu-central-1.pooler.supabase.com:5432/postgres"
TELEGRAM_BOT_TOKEN="8298054149:AAEvmXLe747wpZKh4V56_fRWeO042KES-7c"
```

Замените `YOUR_PASSWORD_HERE` на пароль вашей Supabase базы данных. Пароль вы можете найти в консоли Supabase.

## Шаг 2: Проверить подключение к БД

После заполнения пароля, проверьте подключение:

```bash
npx prisma db push
```

Если подключение успешно, вы должны увидеть сообщение о создании таблицы.

## Шаг 3: Запустить проект

### Режим разработки (с hot-reload)

```bash
npm run start:dev
```

### Production режим

```bash
npm run build
npm run start:prod
```

Приложение запустится на `http://localhost:3000`

**Доступные адреса:**

- API Server: http://localhost:3000
- Swagger UI: http://localhost:3000/api (интерактивная документация API)
- WebSocket: ws://localhost:3000

## Шаг 4: Протестировать приложение

### Опция 1: Через Swagger UI (РЕКОМЕНДУЕТСЯ!)

- Откройте http://localhost:3000/api в браузере
- Используйте интерактивный интерфейс для тестирования API
- Нажмите "Try it out" на нужном endpoint
- Смотрите примеры запросов и ответов

Подробнее: [SWAGGER.md](./SWAGGER.md)

### Опция 2: Через HTML Интерфейс

- Откройте файл `bot-control.html` в браузере
- Используйте интерфейс для управления ботом в реальном времени

### Опция 3: Через REST API

#### Получить состояние бота

```bash
curl http://localhost:3000/api/bot/state
```

Ответ:

```json
{
  "isActive": true,
  "isRunning": true
}
```

#### Включить бота

```bash
curl -X POST http://localhost:3000/api/bot/enable
```

#### Отключить бота

```bash
curl -X POST http://localhost:3000/api/bot/disable
```

#### Переключить состояние бота

```bash
curl -X POST http://localhost:3000/api/bot/toggle \
  -H "Content-Type: application/json" \
  -d '{"isActive": true}'
```

### Опция 4: Через WebSocket (JavaScript)

**Пример в браузерной консоли:**

```javascript
const socket = io("http://localhost:3000");

// Получить состояние бота
socket.on("botState", (state) => {
  console.log("Bot state:", state);
});

// Включить бота
socket.emit("toggleBot", { isActive: true });

// Отключить бота
socket.emit("toggleBot", { isActive: false });
```

## 📊 Управление БД

### Открыть Prisma Studio

```bash
npm run prisma:studio
```

Это откроет визуальный интерфейс для управления БД на `http://localhost:5555`

### Просмотреть схему БД

```bash
cat prisma/schema.prisma
```

### Создать новую миграцию после изменения schema.prisma

```bash
npm run prisma:migrate
```

## 🏗️ Архитектура проекта

```
EatBotBackBOT/
├── src/
│   ├── app.module.ts              # Главный модуль
│   ├── app.controller.ts          # Главный контроллер
│   ├── app.service.ts             # Главный сервис
│   ├── main.ts                    # Точка входа
│   │
│   ├── bot/                       # Модуль управления ботом
│   │   ├── bot.module.ts          # Модуль
│   │   ├── bot.service.ts         # Бизнес логика
│   │   ├── bot.controller.ts      # REST API (HTTP)
│   │   └── bot.gateway.ts         # WebSocket (Real-time)
│   │
│   └── database/                  # Модуль работы с БД
│       ├── database.module.ts     # Модуль
│       └── database.service.ts    # Prisma Service
│
├── prisma/
│   ├── schema.prisma              # Prisma schema
│   └── migrations/                # Миграции БД
│
├── package.json                   # Зависимости проекта
├── tsconfig.json                  # TypeScript конфигурация
├── .env                           # Переменные окружения (ЗАПОЛНИТЬ!)
├── .env.example                   # Пример файла .env
├── bot-control.html               # HTML интерфейс для управления
└── README.md                      # Документация
```

## 🔐 Переменные окружения

| Переменная           | Описание                     | Пример                                    |
| -------------------- | ---------------------------- | ----------------------------------------- |
| `DATABASE_URL`       | URL подключения к PostgreSQL | `postgresql://user:password@host:5432/db` |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot API Token       | `8298054149:AAEvmXLe...`                  |

## 📝 Структура БД

```sql
TABLE Bot {
  id       INTEGER PRIMARY KEY AUTO_INCREMENT
  isActive BOOLEAN DEFAULT true
}
```

## 🚨 Решение проблем

### Ошибка: "Authentication failed against database server"

- **Причина:** Неправильный пароль в `.env`
- **Решение:** Проверьте, что вы правильно заполнили пароль Supabase

### Ошибка: "Cannot find module '@nestjs/core'"

- **Причина:** Зависимости не установлены
- **Решение:** Запустите `npm install`

### Ошибка: "Port 3000 is already in use"

- **Причина:** Другой процесс использует порт 3000
- **Решение:** Завершите процесс или измените порт в `src/main.ts`

### WebSocket не подключается

- **Причина:** CORS или URL ошибка
- **Решение:** Проверьте, что в браузере используется правильный URL (http://localhost:3000)

## 💡 Советы

1. **Горячая перезагрузка (Hot reload):** Используйте `npm run start:dev` для разработки - приложение автоматически перезагружается при изменении кода

2. **WebSocket и клиенты:** Все подключенные WebSocket клиенты автоматически получают обновления при изменении состояния бота

3. **БД:** Состояние бота сохраняется в БД, поэтому при перезагрузке приложения состояние восстанавливается

4. **Telegram Bot:** При запуске приложения бот автоматически запустится, если `isActive = true` в БД

## 📚 Дополнительные ресурсы

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Socket.io Documentation](https://socket.io/docs)
- [Telegraf Documentation](https://telegraf.js.org)
- [Supabase Documentation](https://supabase.com/docs)

## ❓ Вопросы и поддержка

Если у вас возникли проблемы:

1. Проверьте файл `.env` - пароль должен быть заполнен
2. Убедитесь, что зависимости установлены: `npm install`
3. Проверьте логи приложения в терминале
4. Используйте Prisma Studio для отладки: `npm run prisma:studio`

---

**Готово!** Ваше приложение готово к работе! 🎉
