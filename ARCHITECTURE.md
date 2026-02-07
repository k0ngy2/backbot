# 📋 EatBot Architecture & Features

## 🎯 Overview

EatBot - это полнофункциональное приложение для управления Telegram ботом с использованием:

- ✅ **NestJS** - современный фреймворк для Node.js
- ✅ **Prisma ORM** - работа с БД
- ✅ **PostgreSQL** - база данных (Supabase)
- ✅ **WebSocket** - синхронизация в реальном времени
- ✅ **REST API** - HTTP endpoints
- ✅ **Telegraf** - Telegram Bot Library

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐    ┌──────────────────┐              │
│  │  Web Browser     │    │  REST Client     │              │
│  │  (bot-control.   │    │  (curl, axios)   │              │
│  │   html)          │    │                  │              │
│  └────────┬─────────┘    └─────────┬────────┘              │
│           │                         │                       │
│           └────────────┬────────────┘                       │
│                        │                                    │
└────────────────────────┼────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   WebSocket         REST API        Telegram API
        │                │                │
┌───────┴────────────────┴────────────────┴──────────┐
│              NestJS APPLICATION                     │
├────────────────────────────────────────────────────┤
│                                                    │
│  ┌──────────────────┐       ┌──────────────────┐  │
│  │  Bot Module      │       │  Database Module │  │
│  ├──────────────────┤       ├──────────────────┤  │
│  │ • Controller     │       │ • Service        │  │
│  │ • Gateway        │       │ • Configs        │  │
│  │ • Service        │       │ • Prisma Client  │  │
│  └────────┬─────────┘       └────────┬─────────┘  │
│           │                          │            │
│           │        ┌────────────────┘             │
│           │        │                              │
│           ▼        ▼                              │
│  ┌───────────────────────────────────┐           │
│  │   Bot Service (Business Logic)    │           │
│  │                                   │           │
│  │  • State Management               │           │
│  │  • Telegram Bot Launch/Stop       │           │
│  │  • Database Operations            │           │
│  │  • Event Broadcasting             │           │
│  └───────────────────┬───────────────┘           │
│                      │                           │
└──────────────────────┼───────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
   PostgreSQL Database        Telegram Bot API
   (Supabase)                (telegraf lib)
        │                             │
   ┌────┴────┐               ┌────────┴──────┐
   │ Bot     │               │ Telegram      │
   │ Table   │               │ Users/Chats   │
   └─────────┘               └───────────────┘
```

## 📦 Project Structure

```
src/
├── main.ts
│   └── Application entry point
│       - Initialize NestJS app
│       - Enable CORS
│       - Listen on port 3000
│
├── app.module.ts
│   └── Root module
│       - ConfigModule (environment variables)
│       - DatabaseModule
│       - BotModule
│
├── bot/
│   ├── bot.module.ts
│   │   └── Feature module for bot logic
│   │       - Imports DatabaseModule
│   │       - Exports BotService, BotGateway
│   │
│   ├── bot.service.ts
│   │   └── Core business logic
│   │       ✓ initBotState()       - Load state from DB
│   │       ✓ startBot()           - Launch Telegram bot
│   │       ✓ stopBot()            - Stop Telegram bot
│   │       ✓ getBotState()        - Get current state
│   │       ✓ toggleBotState()     - Enable/Disable bot
│   │
│   ├── bot.controller.ts
│   │   └── HTTP REST API
│   │       GET  /api/bot/state      - Get bot state
│   │       POST /api/bot/toggle     - Toggle bot
│   │       POST /api/bot/enable     - Enable bot
│   │       POST /api/bot/disable    - Disable bot
│   │
│   └── bot.gateway.ts
│       └── WebSocket Real-time communication
│           ✓ Connect/Disconnect handlers
│           ✓ getBotState() - Request current state
│           ✓ toggleBot()   - Change bot state
│           ✓ Broadcasting  - Send updates to all clients
│
└── database/
    ├── database.module.ts
    │   └── Database feature module
    │       - Provides DatabaseService
    │
    └── database.service.ts
        └── Prisma ORM wrapper
            - OnModuleInit - Connect to DB
            - OnModuleDestroy - Disconnect from DB
            - Extends PrismaClient
```

## 🔄 Data Flow Diagrams

### WebSocket State Update Flow

```
Client A                    Server                    Client B/C
   │                           │                         │
   │─────toggleBot()──────────→│                         │
   │                           │                         │
   │                    Save to Database                 │
   │                           │                         │
   │                    Get Updated State                │
   │                           │                         │
   │←─────botState event───────│────botState event──────→│
   │                           │                         │
   └─── UI Updates ───┘    All Clients Synced      ┌─────┴─────┐
                                                  UI Updates
```

### Application Startup Flow

```
Start Application
       │
       ▼
Load .env variables
       │
       ▼
Initialize Prisma Client
       │
       ▼
DatabaseService.onModuleInit()
   └─→ Connect to PostgreSQL
       │
       ▼
BotService.onModuleInit()
   ├─→ Initialize Telegraf instance
   ├─→ Setup bot commands
   └─→ Load state from database
       │
       ├─→ isActive = true? ──YES──→ startBot()
       │                               └─→ telegraf.launch()
       │
       ├─→ isActive = false? ──YES──→ Keep stopped
       │
       ▼
Listen on http://localhost:3000
   ├─→ REST API ready
   ├─→ WebSocket ready
   └─→ Telegram Bot ready
```

### Bot State Toggle Flow

```
REST API Client                 WebSocket Client
        │                               │
        │ POST /api/bot/toggle         │
        │ { isActive: true }           │
        │                               │
        └──────────────────┬───────────→│
                           │
                           ▼
                    BotController
                           │
                           ▼
                    BotService.toggleBotState()
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
    Update DB      Start/Stop         Get New
    (isActive)     Telegram            State
                      Bot
         │                 │                 │
         └─────────────────┼─────────────────┘
                           │
                           ▼
                    Emit 'botState' to all
                    connected WebSocket clients
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
   Client A updates   Client B updates  Client C updates
   their UI           their UI          their UI
```

## 🔗 API Endpoints

### REST API

| Method | Endpoint           | Description           | Body                      |
| ------ | ------------------ | --------------------- | ------------------------- |
| GET    | `/api/bot/state`   | Get current bot state | -                         |
| POST   | `/api/bot/toggle`  | Toggle bot state      | `{ "isActive": boolean }` |
| POST   | `/api/bot/enable`  | Enable bot            | -                         |
| POST   | `/api/bot/disable` | Disable bot           | -                         |

### Response Format

```json
{
  "isActive": boolean,   // Database state
  "isRunning": boolean   // Current runtime state
}
```

## 📡 WebSocket Events

### Client → Server

```javascript
// Request current bot state
socket.emit("getBotState");

// Toggle bot state
socket.emit("toggleBot", { isActive: true });
```

### Server → Client

```javascript
// Receive bot state (sent on connect or when state changes)
socket.on("botState", (state) => {
  // state = { isActive: boolean, isRunning: boolean }
});

// Error response
socket.on("error", (error) => {
  // error = { message: string }
});
```

## 💾 Database Schema

```prisma
model Bot {
  id       Int     @id @default(autoincrement())
  isActive Boolean @default(true)
}
```

**Explanation:**

- `id`: Primary key, auto-incremented
- `isActive`: Boolean flag indicating if bot should be active
  - `true`: Bot is enabled (will be started)
  - `false`: Bot is disabled (will be stopped)

## 🔐 Telegram Bot Integration

The application uses **Telegraf** library:

- Automatically starts/stops based on `isActive` flag
- Handles bot lifecycle
- Can be extended with more message handlers

```typescript
// Current handlers
- /start - Bot start command
- /help  - Bot help command
- text   - Echo all text messages
```

## 🌐 Real-time Synchronization

All connected WebSocket clients automatically receive:

1. **Initial state** - When client connects
2. **State updates** - When any client toggles bot state
3. **Error notifications** - When operations fail

This ensures all clients are always synchronized with the server state.

## 🚀 Technologies Used

| Technology | Version | Purpose              |
| ---------- | ------- | -------------------- |
| NestJS     | 10.3.0  | Backend framework    |
| TypeScript | 5.3.3   | Programming language |
| Prisma     | 5.8.0   | ORM                  |
| PostgreSQL | Latest  | Database             |
| Socket.io  | 4.7.2   | WebSocket library    |
| Telegraf   | 4.15.0  | Telegram Bot library |

## 📊 State Management

```
┌─────────────────────┐
│   Database (DB)     │
│   Source of Truth   │
│   isActive: bool    │
└──────────┬──────────┘
           │
           ▼
    ┌─────────────┐
    │ Bot Service │
    │ Load State  │
    └────┬────────┘
         │
         ├──→ if isActive: startBot()
         │         └─→ Telegram Bot Running
         │
         └──→ if !isActive: stopBot()
                  └─→ Telegram Bot Stopped
```

## 🎯 Key Features

### ✅ State Persistence

- Bot state is saved in PostgreSQL database
- State is restored on application restart

### ✅ Real-time Synchronization

- All connected clients receive state updates instantly via WebSocket
- No polling required

### ✅ REST API Support

- Traditional HTTP endpoints for bot control
- Can be used with curl, Postman, axios, etc.

### ✅ Telegram Bot Management

- Automatic start/stop based on database state
- Extensible command handlers

### ✅ Type Safety

- Full TypeScript support
- Type checking at compile time

### ✅ Database Abstraction

- Prisma ORM handles all database operations
- Easy to modify schema and create migrations

## 🔧 Configuration

All configuration is managed through environment variables in `.env`:

```
DATABASE_URL=postgresql://...
TELEGRAM_BOT_TOKEN=...
```

## 📝 Notes

- Application runs on `http://localhost:3000`
- WebSocket server is on the same port as HTTP server
- Database changes are automatically synced to all connected clients
- Bot state is the single source of truth in the database
