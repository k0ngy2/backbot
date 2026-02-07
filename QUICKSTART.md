# ⚡ Quick Start Guide

## 🎯 5 Minute Setup

### 1️⃣ Заполнить пароль БД (30 секунд)

Откройте `.env` и замените `YOUR_PASSWORD_HERE` на пароль Supabase:

```env
DATABASE_URL="postgresql://postgres.flklwxwlxzhzzxqzdvfs:ВАШЕ_ПАРОЛЬ_ЗДЕСь@aws-1-eu-central-1.pooler.supabase.com:5432/postgres"
```

### 2️⃣ Синхронизировать БД (1 минута)

```bash
npx prisma db push
```

Вы должны увидеть:

```
✓ Prisma schema pushed to Database
```

### 3️⃣ Запустить приложение (1 минута)

```bash
npm run start:dev
```

Вы должны увидеть:

```
[Nest] PORT 3000 listening
Bot service running on http://localhost:3000
Swagger API docs available at http://localhost:3000/api
```

### 4️⃣ Протестировать (2 минуты)

**Способ 1: Через Swagger UI (ЛУЧШИЙ ВАРИАНТ!)**

- Откройте http://localhost:3000/api в браузере
- Нажмите "Try it out" на нужном endpoint
- Заполните параметры и нажмите "Execute"

**Способ 2: Через HTML**

- Откройте `bot-control.html` в браузере

**Способ 3: Через curl**

```bash
# Получить состояние
curl http://localhost:3000/api/bot/state

# Включить бота
curl -X POST http://localhost:3000/api/bot/enable

# Отключить бота
curl -X POST http://localhost:3000/api/bot/disable
```

**Способ 3: Через WebSocket**

```javascript
const socket = io("http://localhost:3000");
socket.emit("toggleBot", { isActive: true });
```

---

## 📋 Часто используемые команды

```bash
# Режим разработки (автоперезагрузка)
npm run start:dev

# Swagger документация доступна по адресу
# http://localhost:3000/api

# Production сборка
npm run build && npm run start:prod

# Просмотр БД
npm run prisma:studio

# Проверка линт ошибок
npm run lint

# Форматирование кода
npm run format

# Запуск тестов
npm run test
```

---

## 🐛 Troubleshooting

| Проблема                    | Решение                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `Authentication failed`     | Заполните пароль в `.env`                                      |
| `Port 3000 already in use`  | Убейте процесс: `lsof -ti:3000 \| xargs kill -9` (macOS/Linux) |
| `Cannot find module`        | Запустите `npm install`                                        |
| `WebSocket не подключается` | Проверьте URL: `http://localhost:3000`                         |

---

## 📊 API Cheat Sheet

### GET Bot State

```bash
curl http://localhost:3000/api/bot/state
```

### Enable Bot

```bash
curl -X POST http://localhost:3000/api/bot/enable
```

### Disable Bot

```bash
curl -X POST http://localhost:3000/api/bot/disable
```

### Toggle Bot

```bash
curl -X POST http://localhost:3000/api/bot/toggle \
  -H "Content-Type: application/json" \
  -d '{"isActive": true}'
```

---

## 🌐 WebSocket Examples

### JavaScript (Node.js/Browser)

```javascript
const io = require("socket.io-client");
const socket = io("http://localhost:3000");

// Connect
socket.on("connect", () => {
  console.log("Connected!");
  socket.emit("getBotState");
});

// Listen for state
socket.on("botState", (state) => {
  console.log("Bot state:", state);
});

// Toggle bot
socket.emit("toggleBot", { isActive: true });
```

### Python

```python
from socketio import Client

sio = Client()

@sio.on('botState')
def on_state(data):
    print('Bot state:', data)

sio.connect('http://localhost:3000')
sio.emit('getBotState')
```

---

## 📁 File Structure

- `src/` - Source code (TypeScript)
- `dist/` - Compiled JavaScript (созданный после `npm run build`)
- `prisma/` - Database schema and migrations
- `.env` - Environment variables (ЗАПОЛНИТЬ!)
- `bot-control.html` - Web interface
- `README.md` - Full documentation

---

## 🚀 Next Steps

1. ✅ Заполнить `.env`
2. ✅ Запустить `npx prisma db push`
3. ✅ Запустить `npm run start:dev`
4. ✅ Открыть http://localhost:3000/api (Swagger документация)
5. ✅ Тестировать endpoints через Swagger UI

---

## 💡 Tips

- **При разработке используйте**: `npm run start:dev` (автоперезагрузка при изменениях)
- **Для продакшена используйте**: `npm run build && npm run start:prod`
- **Просмотр БД**: `npm run prisma:studio` (откроет http://localhost:5555)
- **Состояние бота хранится в БД** - оно восстановится при перезагрузке приложения

---

## 📚 Полная документация

- [README.md](./README.md) - Полное описание проекта
- [SETUP.md](./SETUP.md) - Подробная инструкция по настройке
- [SWAGGER.md](./SWAGGER.md) - Документация по Swagger и API тестированию
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Архитектура и диаграммы

---

**Готово!** Вы готовы к разработке! 🎉
