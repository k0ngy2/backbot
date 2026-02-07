# 🎯 Swagger Quick Reference

## 🚀 Быстрый старт

```bash
# 1. Запустить приложение
npm run start:dev

# 2. Открить в браузере
# http://localhost:3000/api
```

## 📍 URL'ы

| URL                            | Описание             |
| ------------------------------ | -------------------- |
| http://localhost:3000/api      | Swagger UI интерфейс |
| http://localhost:3000/api-json | OpenAPI JSON схема   |
| ws://localhost:3000            | WebSocket соединение |

## 📡 API Endpoints

### Bot Management

```
GET  /api/bot/state     - Получить состояние
POST /api/bot/enable    - Включить бота
POST /api/bot/disable   - Отключить бота
POST /api/bot/toggle    - Переключить состояние
```

### Response Example

```json
{
  "isActive": true,
  "isRunning": true
}
```

## 🧪 Тестирование в Swagger UI

1. Откройте http://localhost:3000/api
2. Выберите нужный endpoint
3. Нажмите "Try it out"
4. Зарежьте параметры (если требуются)
5. Нажмите "Execute"
6. Посмотрите ответ

## 💡 Tips

- **Swagger сохраняет историю запросов** - очень удобно для отладки
- **Swagger показывает все параметры** - даже если забыли прочитать документацию
- **Swagger генерируется автоматически** - из кода с помощью декораторов

## 📊 Swagger Decorators в коде

```typescript
// На контроллере
@ApiTags('Bot')
@Controller('api/bot')

// На методе
@Get('/state')
@ApiOperation({ summary: 'Get bot state' })
@ApiResponse({ status: 200, type: Object })

// С параметром в body
@ApiBody({
  schema: {
    type: 'object',
    properties: { isActive: { type: 'boolean' } }
  }
})
```

## 🔗 Интеграция с другими инструментами

### Postman

```bash
# 1. Получить JSON дизайн
curl http://localhost:3000/api-json > swagger.json

# 2. Открыть Postman
# 3. File → Import → Select File → swagger.json
```

### cURL

```bash
# Использовать примеры из Swagger UI
curl -X GET "http://localhost:3000/api/bot/state" \
  -H "accept: application/json"
```

## 📚 Полная документация

Смотрите [SWAGGER.md](./SWAGGER.md) для подробного описания.

---

**Готово!** Swagger полностью интегрирован! 🚀
