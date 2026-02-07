# EatBot - Telegram Bot with NestJS & WebSocket

Telegram bot управления состояниям через REST API и WebSocket с синхронизацией состояния между всеми клиентами.

## Features

- 🤖 **Telegram Bot Integration** - Интеграция с Telegram Bot API
- 🔄 **WebSocket Real-time Updates** - Синхронизация состояния в реальном времени
- 💾 **Prisma ORM** - Управление БД через Prisma
- 🗄️ **PostgreSQL** - Использование PostgreSQL базы данных
- 📡 **REST API** - REST API для управления ботом
- 📚 **Swagger/OpenAPI** - Интерактивная API документация
- 🎯 **State Management** - Управление состоянием бота (включен/выключен)

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Отредактируйте файл `.env` и заполните пароль:

```env
DATABASE_URL="postgresql://postgres.flklwxwlxzhzzxqzdvfs:YOUR_PASSWORD@aws-1-eu-central-1.pooler.supabase.com:5432/postgres"
TELEGRAM_BOT_TOKEN="8298054149:AAEvmXLe747wpZKh4V56_fRWeO042KES-7c"
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Database Migrations

```bash
npm run prisma:migrate
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The application will be available at:

- **API Server:** http://localhost:3000
- **Swagger UI:** http://localhost:3000/api
- **WebSocket:** ws://localhost:3000

### Production Mode

Build:

```bash
npm run build
```

Run:

```bash
npm run start:prod
```

## 📚 Swagger API Documentation

Интерактивная документация API автоматически генерируется и доступна по адресу:

```
http://localhost:3000/api
```

### Функции Swagger:

- ✅ Полный список всех endpoints
- ✅ Интерактивное тестирование запросов
- ✅ Документация параметров и типов
- ✅ Примеры запросов и ответов
- ✅ Экспорт в JSON/OpenAPI форматы

### Быстрое тестирование:

1. Запустите приложение: `npm run start:dev`
2. Откройте http://localhost:3000/api
3. Нажмите "Try it out" на нужном endpoint
4. Заполните параметры и нажмите "Execute"

Подробное описание: смотрите [SWAGGER.md](./SWAGGER.md)

## API Endpoints

### Get Bot State

```
GET http://localhost:3000/api/bot/state
```

Response:

```json
{
  "isActive": true,
  "isRunning": true
}
```

### Toggle Bot

```
POST http://localhost:3000/api/bot/toggle
Body: { "isActive": true }
```

### Enable Bot

```
POST http://localhost:3000/api/bot/enable
```

### Disable Bot

```
POST http://localhost:3000/api/bot/disable
```

## WebSocket Events

### Connect

Подключитесь к WebSocket серверу:

```javascript
const socket = io("http://localhost:3000");
```

### Get Bot State

```javascript
socket.emit("getBotState");

// Listen for bot state updates
socket.on("botState", (state) => {
  console.log("Bot state:", state);
  // { isActive: true, isRunning: true }
});
```

### Toggle Bot

```javascript
socket.emit("toggleBot", { isActive: true });

// All connected clients will receive the updated state
socket.on("botState", (state) => {
  console.log("Bot state updated:", state);
});
```

## WebSocket Client Example (JavaScript)

```javascript
import io from "socket.io-client";

const socket = io("http://localhost:3000");

// Connect
socket.on("connect", () => {
  console.log("Connected to server");
  socket.emit("getBotState");
});

// Listen for bot state
socket.on("botState", (state) => {
  console.log("Current bot state:", state);
  // Update your UI here
  document.getElementById("botStatus").textContent = state.isActive
    ? "Active"
    : "Inactive";
});

// Toggle bot state
function toggleBot(isActive) {
  socket.emit("toggleBot", { isActive });
}

// Disconnect
socket.on("disconnect", () => {
  console.log("Disconnected from server");
});
```

## HTML Example

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Bot Control</title>
    <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
  </head>
  <body>
    <h1>Bot Control Panel</h1>
    <p>Status: <span id="botStatus">Loading...</span></p>
    <button onclick="toggleBot(true)">Enable Bot</button>
    <button onclick="toggleBot(false)">Disable Bot</button>

    <script>
      const socket = io("http://localhost:3000");

      socket.on("botState", (state) => {
        document.getElementById("botStatus").textContent = state.isActive
          ? "Active"
          : "Inactive";
      });

      function toggleBot(isActive) {
        socket.emit("toggleBot", { isActive });
      }
    </script>
  </body>
</html>
```

## Database Schema

```prisma
model Bot {
  id       Int     @id @default(autoincrement())
  isActive Boolean @default(true)
}
```

## Project Structure

```
src/
├── bot/
│   ├── bot.controller.ts      # REST API Controller
│   ├── bot.gateway.ts          # WebSocket Gateway
│   ├── bot.service.ts          # Bot Logic Service
│   └── bot.module.ts           # Bot Module
├── database/
│   ├── database.service.ts     # Prisma Service
│   └── database.module.ts      # Database Module
├── app.controller.ts           # Main Controller
├── app.module.ts               # Main Module
├── app.service.ts              # Main Service
└── main.ts                     # Application Entry Point
```

## Useful Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Build application
npm run build

# Start production mode
npm run start:prod
```

## Architecture

```
┌─────────────────────────────────┐
│     Telegram Bot (Telegraf)     │
└─────────────────┬───────────────┘
                  │
        ┌─────────▼──────────┐
        │   Bot Service      │
        │ (State Management) │
        └─────────┬──────────┘
                  │
     ┌────────────┼────────────┐
     │            │            │
┌────▼─────┐ ┌──▼──────┐ ┌───▼────┐
│  REST API │ │WebSocket│ │Database│
│(HTTP)    │ │(Real-   │ │(Prisma)│
│          │ │time)    │ │        │
└──────────┘ └─────────┘ └────────┘
```

## Notes

- Убедитесь, что вы заполнили пароль в файле `.env`
- WebSocket автоматически синхронизирует состояние между всеми подключенными клиентами
- При запуске приложения, состояние бота загружается из БД
- Если бот включен (isActive = true), он автоматически запустится при старте приложения

## License

UNLICENSED
