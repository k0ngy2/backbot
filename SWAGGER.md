# 📚 Swagger API Documentation

Swagger документация автоматически генерируется из кода и доступна при запуске приложения.

## 🚀 Запуск и доступ к Swagger

### 1. Запустить приложение

```bash
npm run start:dev
```

### 2. Открыть Swagger UI

Откройте в браузере:

```
http://localhost:3000/api
```

Или отдельно JSON схема:

```
http://localhost:3000/api-json
```

## 📖 Swagger FrontEnd Features

Swagger UI предоставляет интерактивный интерфейс для:

✅ **Просмотра всех endpoints** - полный список всех доступных API методов  
✅ **Тестирования запросов** - прямо из браузера без Postman  
✅ **Параметры и типы** - документация всех параметров запроса и ответа  
✅ **Примеры** - примеры запросов и ответов для каждого endpoint  
✅ **Response codes** - все возможные коды ответов

## 🔍 Доступные Endpoints в Swagger

### Bot Endpoints

#### 1. **GET /api/bot/state** - Получить состояние бота

```
GET http://localhost:3000/api/bot/state
```

**Response:**

```json
{
  "isActive": true,
  "isRunning": true
}
```

#### 2. **POST /api/bot/toggle** - Переключить состояние

```
POST http://localhost:3000/api/bot/toggle
Content-Type: application/json

{
  "isActive": true
}
```

**Response:**

```json
{
  "isActive": true,
  "isRunning": true
}
```

#### 3. **POST /api/bot/enable** - Включить бота

```
POST http://localhost:3000/api/bot/enable
```

**Response:**

```json
{
  "isActive": true,
  "isRunning": true
}
```

#### 4. **POST /api/bot/disable** - Отключить бота

```
POST http://localhost:3000/api/bot/disable
```

**Response:**

```json
{
  "isActive": false,
  "isRunning": false
}
```

### Health Check Endpoint

#### **GET /** - Проверка статуса сервера

```
GET http://localhost:3000/
```

**Response:**

```
Welcome to EatBot! Use WebSocket or REST API to control the bot.
```

## 🧪 Тестирование через Swagger UI

### Способ 1: Встроенное тестирование в браузере

1. Откройте http://localhost:3000/api
2. Выберите нужный endpoint
3. Нажмите кнопку "Try it out"
4. Заполните параметры (если требуются)
5. Нажмите "Execute"
6. Посмотрите Response

### Способ 2: Использование Swagger as a library

```javascript
// Получить Swagger JSON
fetch("http://localhost:3000/api-json")
  .then((res) => res.json())
  .then((openapi) => console.log(openapi));
```

## 📋 Swagger Configuration

Конфигурация Swagger находится в `src/main.ts`:

```typescript
const config = new DocumentBuilder()
  .setTitle("EatBot API")
  .setDescription("Telegram Bot Control API with WebSocket Support")
  .setVersion("1.0.0")
  .addTag("Bot", "Bot management endpoints")
  .addTag("Health", "Health check endpoints")
  .setExternalDoc("Full Documentation", "/api-docs")
  .build();

SwaggerModule.setup("api", app, document, {
  swaggerOptions: {
    persistAuthorization: true,
    tagsSorter: "alpha",
    operationsSorter: "alpha",
  },
});
```

## 🎯 Декораторы Swagger

### На уровне Controller

```typescript
@ApiTags('Bot')
@Controller('api/bot')
export class BotController { ... }
```

### На уровне Method

```typescript
@Get('/state')
@ApiOperation({
  summary: 'Get bot state',
  description: 'Retrieve the current state of the bot from the database',
})
@ApiResponse({
  status: 200,
  type: Object,
  example: { isActive: true, isRunning: true },
})
async getState() { ... }
```

### С Body параметром

```typescript
@Post('/toggle')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      isActive: {
        type: 'boolean',
        example: true,
        description: 'Set bot active status',
      },
    },
    required: ['isActive'],
  },
})
async toggleBot(@Body() data: { isActive: boolean }) { ... }
```

## 🔗 Swagger JSON Schema

Полная OpenAPI схема доступна по адресу:

```
GET http://localhost:3000/api-json
```

Пример структуры:

```json
{
  "openapi": "3.0.0",
  "info": {
    "title": "EatBot API",
    "version": "1.0.0"
  },
  "paths": {
    "/api/bot/state": {
      "get": {
        "tags": ["Bot"],
        "summary": "Get bot state",
        ...
      }
    }
  }
}
```

## 🚀 Экспорт Swagger Documentation

### Способ 1: Сохранить как JSON файл

```bash
# Используя curl
curl http://localhost:3000/api-json > swagger.json

# Затем используйте Swagger Editor: https://editor.swagger.io/
```

### Способ 2: Экспортировать в HTML

```bash
# Установить инструмент
npm install -g swagger-ui

# Экспортировать документацию
swagger-ui -p 8080 http://localhost:3000/api-json
```

## 📊 Интеграция с другими инструментами

### Postman Import

1. Откройте Postman
2. File → Import
3. Paste Raw Text и вставьте JSON с `http://localhost:3000/api-json`
4. Все endpoints автоматически импортируются!

### ReDoc (альтернативный просмотр)

```html
<!DOCTYPE html>
<html>
  <head>
    <title>API Documentation</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link
      href="https://fonts.googleapis.com/css?family=Montserrat:300,400,700|Roboto:300,400,700"
      rel="stylesheet"
    />
    <style>
      body {
        margin: 0;
        padding: 0;
      }
    </style>
  </head>
  <body>
    <redoc spec-url="http://localhost:3000/api-json"></redoc>
    <script src="https://cdn.jsdelivr.net/npm/redoc@latest/bundles/redoc.standalone.js"></script>
  </body>
</html>
```

## 🔐 Security Documentation (Optional)

Для добавления Security в Swagger:

```typescript
const config = new DocumentBuilder()
  .setTitle("EatBot API")
  .addBearerAuth() // Добавить Bearer token auth
  .build();
```

## 🎨 Customization

### Swagger UI опции

```typescript
SwaggerModule.setup("api", app, document, {
  swaggerOptions: {
    // Сохранять авторизацию между сеансами
    persistAuthorization: true,

    // Сортировать теги
    tagsSorter: "alpha",

    // Сортировать операции
    operationsSorter: "alpha",

    // Отключить попытка выполнения
    tryItOutEnabled: false,
  },

  // Custom CSS
  customCss: ".swagger-ui { background: #1a1a1a; }",

  // Custom favicon
  customfavIcon: "/custom-icon.png",
});
```

## 📈 Swagger Analytics

Swagger UI автоматически собирает метрики о:

- Использованных endpoints
- Особенности на которые кликали
- Ошибки в документации

Доступно через Swagger UI Custom Plugin API.

## 🐛 Troubleshooting

### Swagger не загружается

**Проблема:** Страница `/api` возвращает 404
**Решение:** Убедитесь, что приложение запущено и `SwaggerModule.setup()` был вызван в main.ts

### Endpoints не видны в Swagger

**Проблема:** Endpoints есть в коде, но не видны в Swagger
**Решение:** Добавьте декораторы `@ApiOperation()` и `@ApiResponse()` к методам контроллера

### Swagger стиль выглядит странно

**Проблема:** CSS не загружается корректно
**Решение:** Проверьте CORS и убедитесь что CDN доступен

## 📚 Дополнительные ресурсы

- [NestJS Swagger Documentation](https://docs.nestjs.com/openapi/introduction)
- [OpenAPI Specification](https://spec.openapis.org/oas/v3.0.3)
- [Swagger UI Docs](https://github.com/swagger-api/swagger-ui)
- [ReDoc Documentation](https://redoc.ly/)

## ✅ Checklist

- [ ] Запустить приложение `npm run start:dev`
- [ ] Открыть http://localhost:3000/api
- [ ] Протестировать endpoints через Swagger UI
- [ ] Экспортировать JSON если нужно
- [ ] Импортировать в Postman для дальнейшей работы

---

**Готово!** Swagger документация полностью интегрирована в проект! 🎉
