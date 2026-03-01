# 🔌 API Reference для EatBot Backend

## 📝 Обзор

Этот документ описывает все API endpoints, которые использует Telegram бот EatBot для взаимодействия с backend сервером.

---

## 🌐 Базовые URLs

```typescript
// Из src/config/urls.config.ts
Base URL: http://localhost:4000
```

### Запуск бота
Бот запускается на порту, определяемом функцией `find-available-port`

---

## 👥 Users API

### 1️⃣ Создание пользователя (регистрация)

**Endpoint:** `POST /users`

**Запрос:**
```json
{
  "telegramId": "123456789",
  "age": 25,
  "height": 180,
  "weight": 75,
  "gender": "М",
  "goal": "Похудение",
  "activity": "Средняя активность",
  "timeZone": "UTC+5",
  "mode": "deployment"
}
```

**Ответ (200):**
```json
{
  "id": "...",
  "telegramId": "123456789",
  "age": 25,
  "height": 180,
  "weight": 75,
  "gender": "М",
  "goal": "Похудение",
  "activity": "Средняя активность",
  "timeZone": "UTC+5",
  "targetCalories": 1800,
  "targetProtein": 120,
  "targetFat": 60,
  "targetCarbs": 200,
  "createdAt": "2024-...",
  "updatedAt": "2024-..."
}
```

**Ошибка (400/409):**
```json
{
  "error": true,
  "message": "User already exists or invalid data"
}
```

---

### 2️⃣ Получение пользователя (поиск по Telegram ID)

**Endpoint:** `GET /users/by-telegram/{telegramId}`

**Запрос:**
- Параметры: `telegramId` (строка)

**Ответ (200):**
```json
{
  "id": "...",
  "telegramId": "123456789",
  "age": 25,
  "height": 180,
  "weight": 75,
  "gender": "М",
  "goal": "Похудение",
  "activity": "Средняя активность",
  "timeZone": "UTC+5"
}
```

**Ошибка (404):**
```json
{
  "error": true,
  "message": "User not found"
}
```

**Использование в боте:**
- Вызывается в `/start` для проверки, новый ли пользователь
- Если 404 → инициировать онбординг

---

## 📋 Profile API

### 3️⃣ Получение профиля пользователя

**Endpoint:** `GET /profile/{telegramId}`

**Запрос:**
- Параметры: `telegramId` (строка)

**Ответ (200):**
```json
{
  "id": "...",
  "telegramId": "123456789",
  "age": 25,
  "height": 180,
  "weight": 75,
  "gender": "М",
  "goal": "Похудение",
  "activity": "Средняя активность",
  "timeZone": "UTC+5",
  "targetCalories": 1800,
  "targetProtein": 120,
  "targetFat": 60,
  "targetCarbs": 200,
  "progress": {
    "targetCalories": 1800,
    "gainedCalories": 450,
    "targetProtein": 120,
    "gainedProtein": 35,
    "targetFat": 60,
    "gainedFat": 15,
    "targetCarbs": 200,
    "gainedCarbs": 50
  }
}
```

**Ошибка (404):**
```json
{
  "error": true,
  "message": "Profile not found"
}
```

**Использование в боте:**
- Вызывается при нажатии "⚙️ Профиль"
- Отображает профиль с прогрессом дня

---

### 4️⃣ Обновление одного поля профиля

**Endpoint:** `PATCH /profile/{telegramId}`

**Запрос:**
```json
{
  "fieldName": value
}
```

**Примеры:**
```json
{ "age": 26 }
{ "gender": "Ж" }
{ "height": 175 }
{ "weight": 73 }
{ "goal": "Поддержка" }
{ "activity": "Высокая активность" }
{ "timeZone": "UTC+4" }
```

**Ответ (200):**
```json
{
  "id": "...",
  "telegramId": "123456789",
  "age": 26,
  "gender": "Ж",
  "height": 175,
  "weight": 73,
  "goal": "Поддержка",
  "activity": "Высокая активность",
  "timeZone": "UTC+4",
  "targetCalories": 1700,
  "targetProtein": 110,
  "targetFat": 55,
  "targetCarbs": 190
}
```

**Ошибка (400):**
```json
{
  "error": true,
  "message": "Invalid field or value"
}
```

**Ошибка (404):**
```json
{
  "error": true,
  "message": "Profile not found"
}
```

**Использование в боте:**
- Вызывается при каждом сохранении значения в режиме редактирования
- В `handleEditModeResponse()` → `updateUserField()`
- Всегда отправляет только ОДНО поле за раз

---

## 🍽 Food Analysis API

### 5️⃣ Анализ пищи

**Endpoint:** `POST /food-analysis/analyze`

**Запрос (с фото):**
```json
{
  "imageUrl": "https://api.telegram.org/file/bot.../...",
  "mode": "deployment"
}
```

**Запрос (с текстом):**
```json
{
  "text": "порция риса с курицей",
  "mode": "deployment"
}
```

**Ответ (200):**
```json
{
  "dish": "Рис с курицей",
  "estimated_weight_g": 300,
  "nutrition": {
    "per_100g": {
      "calories": 130,
      "protein": 12,
      "fat": 4,
      "carbs": 15
    },
    "total": {
      "calories": 390,
      "protein": 36,
      "fat": 12,
      "carbs": 45
    }
  }
}
```

**Ошибка (200 с error flag):**
```json
{
  "error": true,
  "message": "Could not analyze image"
}
```

**Ошибка (400):**
```json
{
  "error": true,
  "message": "Missing imageUrl or text"
}
```

**Использование в боте:**
- Вызывается при отправке фото в режиме "🥗 Посчитать калории"
- Вызывается при отправке текста в режиме "🥗 Посчитать калории"
- Результат форматируется и показывается пользователю в боте

---

## 🔍 Параметры валидации

### Gender (пол)
```
Допустимые значения: "М" или "Ж"
```

### Goal (цель)
```
Допустимые значения:
- "Похудение"
- "Поддержка"
- "Набор"
```

### Activity (активность)
```
Допустимые значения:
- "Минимальная активность"
- "Лёгкая активность"
- "Средняя активность"
- "Высокая активность"
```

### Age (возраст)
```
Диапазон: 1-120 лет
Тип: integer
```

### Height (рост)
```
Диапазон: 100-250 см
Тип: integer
```

### Weight (вес)
```
Диапазон: 20-250 кг
Тип: integer
```

### TimeZone (часовой пояс)
```
Формат: "UTC±X" (например: "UTC+5", "UTC-3", "UTC+0")
Диапазон: UTC-12 до UTC+14
```

---

## 📊 Flow диаграмма API вызовов

```
[Пользователь] 
    ├─ /start (новый)
    │  └─ GET /users/by-telegram/{id} → 404
    │     └─ Показать онбординг
    │
    ├─ Прошел онбординг
    │  └─ POST /users (все данные)
    │     └─ Сохранить, показать главное меню
    │
    ├─ Нажал "⚙️ Профиль"
    │  └─ GET /profile/{id}
    │     └─ Показать профиль с прогрессом
    │
    ├─ Нажал "✏️ Изменить"
    │  ├─ Выбрал "👤 Возраст"
    │  ├─ Ввел 26
    │  └─ PATCH /profile/{id} {"age": 26}
    │     └─ Показать "✅ Изменения сохранены!"
    │
    ├─ Нажал "🥗 Посчитать калории"
    │  ├─ Отправил фото
    │  │  └─ POST /food-analysis/analyze {"imageUrl": "..."}
    │  └─ Отправил текст
    │     └─ POST /food-analysis/analyze {"text": "..."}
    │        └─ Показать результат анализа
    │
    └─ /start (существующий)
       └─ GET /users/by-telegram/{id} → 200
          └─ Показать главное меню
```

---

## ⚙️ Конфигурация

### Порты
- **Backend API**: `http://localhost:4000` (configurable в `urls.config.ts`)
- **Bot server**: Динамический (используется `find-available-port`)
- **Application API**: `http://localhost:3000`

### Timeouts
```typescript
// Все API запросы имеют timeout: 30000 (30 сек)
// Кроме food-analysis: timeout: 60000 (60 сек)
```

### Mode
```typescript
// Каждый запрос отправляет mode
// Обычно: "deployment"
// Получается из bot.mode в БД
```

---

## 🚨 Обработка ошибок

### Что делает бот при ошибке API:

1. **GET /users/by-telegram/{id}** - 404
   → Начинает онбординг (новый пользователь ✅)

2. **POST /users** - error
   → Показывает "❌ Возникла техническая неполадка"
   → Предлагает переделать последний шаг

3. **GET /profile/{id}** - ошибка
   → Показывает "❌ Не удалось загрузить профиль"

4. **PATCH /profile/{id}** - ошибка
   → Показывает "❌ Не удалось сохранить изменения"
   → Остается в режиме редактирования

5. **POST /food-analysis/analyze** - ошибка
   → Показывает "❌ Возникла техническая неполадка при анализе"
   → Предлагает попробовать еще раз

---

## 🧪 cURL примеры для тестирования

### Создание пользователя
```bash
curl -X POST http://localhost:4000/users \
  -H "Content-Type: application/json" \
  -d '{
    "telegramId": "123456789",
    "age": 25,
    "height": 180,
    "weight": 75,
    "gender": "М",
    "goal": "Похудение",
    "activity": "Средняя активность",
    "timeZone": "UTC+5",
    "mode": "deployment"
  }'
```

### Проверка пользователя
```bash
curl http://localhost:4000/users/by-telegram/123456789
```

### Получение профиля
```bash
curl http://localhost:4000/profile/123456789
```

### Обновление поля
```bash
curl -X PATCH http://localhost:4000/profile/123456789 \
  -H "Content-Type: application/json" \
  -d '{"age": 26}'
```

### Анализ пищи
```bash
curl -X POST http://localhost:4000/food-analysis/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "порция риса с курицей",
    "mode": "deployment"
  }'
```

---

## 📝 Логирование

Бот логирует все API запросы в следующем формате:

```
[API Request] GET /profile/123456789
[API Response] GET /profile/123456789 - Status: 200
[API Data] {...полные данные ответа...}

[API Error] POST http://localhost:4000/users
   Status: 400
   Message: Invalid field
```

---

## 🔄 Версионирование

Текущая версия API: **1.0**

Все endpoints используют JSON для запросов и ответов.

---

## 📞 Требования к backend

1. ✅ Все endpoints должны быть доступны
2. ✅ Должны возвращать правильные HTTP статусы (200, 400, 404 и т.д.)
3. ✅ Должны возвращать JSON
4. ✅ Должны обрабатывать `mode` параметр
5. ✅ Должны поддерживать PATCH с частичными обновлениями
6. ✅ Должны валидировать входные данные
7. ✅ Должны отправлять `targetCalories`, `targetProtein` и т.д. при создании пользователя

---

## ✨ Заметки

- Все `telegramId` передаются как строки, а не числа
- `timeZone` должен быть в формате "UTC±X"
- `mode` обычно "deployment", но может быть переодически для тестирования
- Progress данные обновляются автоматически на backend при добавлении новых блюд
