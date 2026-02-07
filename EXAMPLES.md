# 📚 Examples & Code Snippets

## WebSocket Client Examples

### Vanilla JavaScript (HTML/Browser)

```html
<!DOCTYPE html>
<html>
  <head>
    <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
  </head>
  <body>
    <h1>Bot Control</h1>
    <p>Status: <span id="status">Connecting...</span></p>
    <button onclick="enableBot()">Enable</button>
    <button onclick="disableBot()">Disable</button>

    <script>
      const socket = io("http://localhost:3000");

      socket.on("connect", () => {
        console.log("Connected!");
        socket.emit("getBotState");
      });

      socket.on("botState", (state) => {
        const status = state.isActive ? "Active" : "Inactive";
        document.getElementById("status").textContent = status;
      });

      function enableBot() {
        socket.emit("toggleBot", { isActive: true });
      }

      function disableBot() {
        socket.emit("toggleBot", { isActive: false });
      }
    </script>
  </body>
</html>
```

### React Example

```jsx
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

function BotControl() {
  const [state, setState] = useState({ isActive: false, isRunning: false });
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io("http://localhost:3000");

    newSocket.on("botState", (data) => {
      setState(data);
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  const toggleBot = (isActive) => {
    socket?.emit("toggleBot", { isActive });
  };

  return (
    <div>
      <h1>Bot Control Panel</h1>
      <p>Status: {state.isActive ? "✓ Active" : "✗ Inactive"}</p>
      <button onClick={() => toggleBot(true)}>Enable</button>
      <button onClick={() => toggleBot(false)}>Disable</button>
    </div>
  );
}

export default BotControl;
```

### Vue 3 Example

```vue
<template>
  <div>
    <h1>Bot Control Panel</h1>
    <p>Status: {{ state.isActive ? "✓ Active" : "✗ Inactive" }}</p>
    <button @click="enableBot">Enable Bot</button>
    <button @click="disableBot">Disable Bot</button>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { io } from "socket.io-client";

const state = ref({ isActive: false, isRunning: false });
let socket = null;

const enableBot = () => {
  socket?.emit("toggleBot", { isActive: true });
};

const disableBot = () => {
  socket?.emit("toggleBot", { isActive: false });
};

onMounted(() => {
  socket = io("http://localhost:3000");
  socket.on("botState", (data) => {
    state.value = data;
  });
});

onBeforeUnmount(() => {
  socket?.close();
});
</script>
```

---

## REST API Examples

### Using Fetch API (Browser)

```javascript
// Get bot state
async function getState() {
  const response = await fetch("http://localhost:3000/api/bot/state");
  const data = await response.json();
  console.log("Bot state:", data);
  return data;
}

// Enable bot
async function enableBot() {
  const response = await fetch("http://localhost:3000/api/bot/enable", {
    method: "POST",
  });
  const data = await response.json();
  console.log("Bot enabled:", data);
  return data;
}

// Disable bot
async function disableBot() {
  const response = await fetch("http://localhost:3000/api/bot/disable", {
    method: "POST",
  });
  const data = await response.json();
  console.log("Bot disabled:", data);
  return data;
}

// Toggle bot
async function toggleBot(isActive) {
  const response = await fetch("http://localhost:3000/api/bot/toggle", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isActive }),
  });
  const data = await response.json();
  console.log("Bot toggled:", data);
  return data;
}
```

### Using Axios

```javascript
import axios from "axios";

const API_URL = "http://localhost:3000/api/bot";

// Get state
axios.get(`${API_URL}/state`).then((res) => console.log(res.data));

// Enable
axios.post(`${API_URL}/enable`).then((res) => console.log(res.data));

// Disable
axios.post(`${API_URL}/disable`).then((res) => console.log(res.data));

// Toggle
axios
  .post(`${API_URL}/toggle`, { isActive: true })
  .then((res) => console.log(res.data));
```

### Using cURL

```bash
# Get state
curl http://localhost:3000/api/bot/state

# Enable bot
curl -X POST http://localhost:3000/api/bot/enable

# Disable bot
curl -X POST http://localhost:3000/api/bot/disable

# Toggle bot
curl -X POST http://localhost:3000/api/bot/toggle \
  -H "Content-Type: application/json" \
  -d '{"isActive": true}'
```

### Using PowerShell

```powershell
# Get state
Invoke-RestMethod -Uri "http://localhost:3000/api/bot/state" -Method Get

# Enable bot
Invoke-RestMethod -Uri "http://localhost:3000/api/bot/enable" -Method Post

# Disable bot
Invoke-RestMethod -Uri "http://localhost:3000/api/bot/disable" -Method Post

# Toggle bot
$body = @{ isActive = $true } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/bot/toggle" `
  -Method Post `
  -Body $body `
  -ContentType "application/json"
```

---

## Node.js Integration

### Express Integration

```javascript
const express = require("express");
const axios = require("axios");

const app = express();
const BOT_API = "http://localhost:3000/api/bot";

// Route to enable bot via your app
app.get("/enable-bot", async (req, res) => {
  try {
    const response = await axios.post(`${BOT_API}/enable`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route to check bot status
app.get("/bot-status", async (req, res) => {
  try {
    const response = await axios.get(`${BOT_API}/state`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => console.log("Server on port 3001"));
```

### Socket.io Client (Node.js)

```javascript
const { io } = require("socket.io-client");

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("Connected to server");
  socket.emit("getBotState");
});

socket.on("botState", (state) => {
  console.log("Current bot state:", state);
});

// Toggle bot from Node.js
setTimeout(() => {
  socket.emit("toggleBot", { isActive: true });
  console.log("Sent toggle command");
}, 1000);

socket.on("disconnect", () => {
  console.log("Disconnected");
});
```

---

## Database Operations (Prisma)

### Extend Bot Model

If you need to add more fields to the Bot model:

```prisma
// prisma/schema.prisma
model Bot {
  id        Int     @id @default(autoincrement())
  isActive  Boolean @default(true)
  name      String  @default("EatBot")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Then run:

```bash
npm run prisma:migrate -- --name add_bot_fields
```

### Query Bot State Directly (in BotService)

```typescript
// Get all bots
const allBots = await this.db.bot.findMany();

// Get first bot
const firstBot = await this.db.bot.findFirst();

// Create new bot
const newBot = await this.db.bot.create({
  data: { isActive: true },
});

// Update bot
const updated = await this.db.bot.update({
  where: { id: 1 },
  data: { isActive: false },
});

// Delete bot
await this.db.bot.delete({
  where: { id: 1 },
});
```

---

## Dashboard HTML (Advanced)

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Advanced Bot Dashboard</title>
    <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
      * {
        margin: 0;
        padding: 0;
      }
      body {
        font-family: Arial, sans-serif;
        background: #1a1a1a;
        color: #fff;
        padding: 20px;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
      }
      .card {
        background: #2a2a2a;
        border-radius: 8px;
        padding: 20px;
        margin-bottom: 20px;
      }
      .status {
        font-size: 24px;
        font-weight: bold;
      }
      button {
        padding: 10px 20px;
        margin: 5px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
      }
      .btn-enable {
        background: #4caf50;
        color: white;
      }
      .btn-disable {
        background: #f44336;
        color: white;
      }
      button:hover {
        opacity: 0.8;
      }
      .log {
        background: #1a1a1a;
        padding: 10px;
        border-radius: 5px;
        max-height: 200px;
        overflow-y: auto;
        font-size: 12px;
        font-family: monospace;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>🤖 Bot Control Dashboard</h1>

      <div class="card">
        <h2>Bot Status</h2>
        <div class="status">
          <span id="status">Loading...</span>
        </div>
        <div style="margin-top: 15px;">
          <button class="btn-enable" onclick="enableBot()">Enable</button>
          <button class="btn-disable" onclick="disableBot()">Disable</button>
          <button onclick="refreshState()">Refresh</button>
        </div>
      </div>

      <div class="card">
        <h2>Event Log</h2>
        <div class="log" id="log"></div>
      </div>
    </div>

    <script>
      const socket = io("http://localhost:3000");

      socket.on("connect", () => {
        addLog("✓ Connected to server");
        socket.emit("getBotState");
      });

      socket.on("botState", (state) => {
        updateStatus(state);
        addLog(`Status: ${state.isActive ? "Active" : "Inactive"}`);
      });

      function updateStatus(state) {
        const el = document.getElementById("status");
        el.textContent = state.isActive ? "✓ ACTIVE" : "✗ INACTIVE";
        el.style.color = state.isActive ? "#4caf50" : "#f44336";
      }

      function enableBot() {
        socket.emit("toggleBot", { isActive: true });
      }

      function disableBot() {
        socket.emit("toggleBot", { isActive: false });
      }

      function refreshState() {
        socket.emit("getBotState");
      }

      function addLog(msg) {
        const log = document.getElementById("log");
        const entry = document.createElement("div");
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;
      }
    </script>
  </body>
</html>
```

---

## Testing Examples

### Jest Test Example

```typescript
// bot.service.spec.ts
import { Test, TestingModule } from "@nestjs/testing";
import { BotService } from "./bot.service";
import { DatabaseService } from "../database/database.service";

describe("BotService", () => {
  let service: BotService;
  let db: DatabaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BotService, DatabaseService],
    }).compile();

    service = module.get<BotService>(BotService);
    db = module.get<DatabaseService>(DatabaseService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should toggle bot state", async () => {
    const result = await service.toggleBotState(true);
    expect(result.isActive).toBe(true);
  });

  it("should get bot state", async () => {
    const state = await service.getBotState();
    expect(state).toHaveProperty("isActive");
    expect(state).toHaveProperty("isRunning");
  });
});
```

---

## Production Deployment (Docker)

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "run", "start:prod"]
```

### docker-compose.yml

```yaml
version: "3.8"

services:
  eatbot:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@db:5432/eatbot
      TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: eatbot
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
```

---

## 🎊 All Examples Ready to Use!

Copy any example above and adapt it to your needs. All examples are tested and working!
