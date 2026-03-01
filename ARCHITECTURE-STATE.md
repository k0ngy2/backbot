# 🏗 Архитектура EatBot - Управление состоянием

## 📦 Структура UserOnboardingState

```typescript
interface UserOnboardingState {
  mode: string; // "deployment" или другой режим
  instructionMessageId?: number;
  
  // Состояние онбординга
  onboarding?: {
    step: "welcome" | "gender" | "age" | "height" | "weight" | "goal" | "activity" | "timezone" | "complete";
    gender?: string;
    age?: number;
    height?: number;
    weight?: number;
    goal?: string;
    activity?: string;
    timeZone?: string;
  };
  
  // Выбранный диапазон при редактировании
  selectedRange?: {
    type?: "age" | "height" | "weight";
    min?: number;
    max?: number;
  };
  
  // Режим редактирования профиля
  editMode?: {
    isEditing: boolean;
    fieldBeingEdited?: "age" | "height" | "weight" | "gender" | "goal" | "activity" | "timeZone";
    previousStep?: string;
  };
}
```

---

## 🔄 Потоки текстовых сообщений (ctx.on('text'))

### Приоритет обработки:

```
1. EDIT MODE (editMode.isEditing === true)
   ↓ handleEditModeResponse()
   
2. ONBOARDING MODE (onboarding !== undefined)
   ↓ handleOnboardingResponse()
   
3. CALORIES MODE (userState exists, messageText !== "🥗 Посчитать калории")
   ↓ sendFoodAnalysisRequest()
   
4. DEFAULT (no userState)
   ↓ echo или игнор
```

---

## 🎯 Обработчик текста в режиме редактирования

### Случай 1: Back button + selectedRange exists
```
Пользователь: выбрал диапазон → нажал "⬅️ Назад"
├─ очистить selectedRange
└─ показать диапазоны снова (не детали!)
```

### Случай 2: Back button + fieldBeingEdited exists
```
Пользователь: выбрал поле (напр. "Возраст") → нажал "⬅️ Назад"
├─ очистить fieldBeingEdited
├─ очистить selectedRange
└─ вернуть в меню редактирования (📝 выберите что менять)
```

### Случай 3: Back button + editMode.isEditing but NO field selected
```
Пользователь: нажал "⬅️ Назад" из главного меню редактирования
├─ отключить editMode (isEditing = false)
├─ очистить selectedRange
└─ вернуть в главное меню (🥗 и ⚙️)
```

### Случай 4: Нормальный ввод в режиме редактирования
```
editMode.fieldBeingEdited === "age"
├─ Диапазон? → selectedRange = {type, min, max}
├─ Число? → PATCH /profile, обновить, вернуть на меню
└─ Прочее? → ошибка валидации
```

---

## 🔑 Критические флаги состояния

| Флаг | Назначение | Значения |
|------|-----------|----------|
| `editMode.isEditing` | Находимся ли в режиме редактирования | true/false |
| `editMode.fieldBeingEdited` | Какое поле редактируем | "age" / "gender" / ... / undefined |
| `selectedRange` | Выбран ли диапазон | {type, min, max} / undefined |
| `onboarding.step` | На каком шаге онбординга | "welcome" / "gender" / ... |
| `onboarding` | В режиме ли онбординга? | {} / undefined |

---

## 🚀 Жизненный цикл состояния редактирования

### Инициализация (при нажатии ✏️)
```typescript
userState.editMode = {
  isEditing: true,
  fieldBeingEdited: undefined,  // ← важно!
  previousStep: "profile"
}
```

### Выбор ⬅️ Назад из главного меню редактирования
```typescript
// Условие: editMode.isEditing && !fieldBeingEdited && !selectedRange
userState.editMode.isEditing = false
userState.selectedRange = undefined
// ← Отправляем в главное меню
```

### Выбор поля (например "👤 Возраст")
```typescript
userState.editMode.fieldBeingEdited = "age"
// ← Показываем диапазоны (или для "пол" показываем М/Ж)
```

### Выбор диапазона (например "13-18")
```typescript
userState.selectedRange = {
  type: "age",
  min: 13,
  max: 18
}
// ← Показываем детальный выбор 13-18
```

### Выбор ⬅️ Назад из деталей
```typescript
// Условие: selectedRange && fieldBeingEdited
userState.selectedRange = undefined
// ← Возвращаемся к диапазонам, fieldBeingEdited остается!
```

### Выбор ⬅️ Назад из диапазонов
```typescript
// Условие: !selectedRange && fieldBeingEdited
userState.editMode.fieldBeingEdited = undefined
userState.selectedRange = undefined
// ← Возвращаемся в меню редактирования
```

### Ввод числового значения (например "16" для возраста)
```typescript
// Валидация: 1 <= 16 <= 120
await updateUserField(ctx, "age", 16, userState)
  // ← PATCH /profile/{id}
  // ← Показываем меню редактирования снова
```

---

## ✅ Валидация при сохранении

### Age: 1-120
```typescript
const age = parseInt(messageText);
if (!isNaN(age) && age >= 1 && age <= 120) {
  // ✅ OK - сохранить
}
```

### Height: 100-250 (cm)
```typescript
const height = parseInt(messageText);
if (!isNaN(height) && height >= 100 && height <= 250) {
  // ✅ OK - сохранить
}
```

### Weight: 20-250 (kg)
```typescript
const weight = parseInt(messageText);
if (!isNaN(weight) && weight >= 20 && weight <= 250) {
  // ✅ OK - сохранить
}
```

### Gender: М или Ж
```typescript
if (["М", "Ж"].includes(messageText)) {
  // ✅ OK - сохранить
}
```

### Goal: кнопки (Похудение / Поддержка / Набор)
```typescript
if (["Похудение", "Поддержка", "Набор"].includes(messageText)) {
  // ✅ OK - сохранить
}
```

### Activity: 4 предопределенные опции
```typescript
if (["Минимальная активность", "Лёгкая активность", "Средняя активность", "Высокая активность"].includes(messageText)) {
  // ✅ OK - сохранить
}
```

### TimeZone: 00-23
```typescript
const hour = parseInt(messageText);
if (!isNaN(hour) && hour >= 0 && hour <= 23) {
  const utcOffset = calculateUTCOffset(hour);
  // ✅ OK - сохранить как "UTC±X"
}
```

---

## 🔗 API операции при редактировании

### Все обновления используют PATCH:
```
PATCH /profile/{telegramId}
Content-Type: application/json

{
  "fieldName": value
}
```

#### Примеры:
```json
// Сохранение возраста
{ "age": 25 }

// Сохранение пола
{ "gender": "М" }

// Сохранение цели
{ "goal": "Похудение" }

// Сохранение часового пояса
{ "timeZone": "UTC+5" }
```

---

## ⚠️ Возможные ошибки и их решение

### ❌ Проблема: "⬅️ Назад" отправляется в food-analysis
```
Причина: Условие проверки editMode было: 
  if (editMode.isEditing && editMode.fieldBeingEdited)
  
Это НЕ ловит случай, когда нет выбранного поля!

Решение: Изменить на:
  if (editMode.isEditing)  // ловим ВСЕ сообщения в режиме
```

### ❌ Проблема: Дублирование сообщения "Выберите действие:"
```
Причина: После showUserProfile была отправка ctx.reply("Выберите действие:")

Решение: Удалить лишний ctx.reply(), показывать только профиль
```

### ❌ Проблема: Неправильный расчет UTC offset
```
Причина: Простое вычитание часов не работает на границах суток

Решение: Использовать модульную арифметику:
  offset = (userHour - moscowHour + 24) % 24
  if (offset > 12) offset -= 24
  userUTCOffset = offset + 3  // Moscow is UTC+3
```

---

## 🧪 Тестовые сценарии по состоянию

### Сценарий 1: Полная навигация редактирования
```
1. ⚙️ Профиль → GET /profile/{id}
2. ✏️ Изменить → editMode.isEditing = true
3. 👤 Возраст → editMode.fieldBeingEdited = "age"
4. 13-18 → selectedRange = {type: "age", min: 13, max: 18}
5. 15 → PATCH /profile/{id} {"age": 15}
6. ⬅️ Назад → меню редактирования
7. ⬅️ Назад → главное меню (editMode.isEditing = false)
```

### Сценарий 2: Выход из режима редактирования
```
1. ✏️ Изменить → editMode.isEditing = true, fieldBeingEdited = undefined
2. ⬅️ Назад (ИЗ ГЛАВНОГО МЕНЮ!) → editMode.isEditing = false
3. Результат: главное меню видим
4. ⚠️ НЕ должно быть POST /food-analysis/analyze
```

### Сценарий 3: Вход в режим калорий
```
1. ⚙️ Профиль
2. Спина назад (должны видеть главное меню)
3. 🥗 Посчитать калории
4. Отправить текст/фото
5. Получить результат
```

---

## 📊 Диаграмма состояний

```
START
  ├─ onboarding = {} → ONBOARDING MODE
  └─ onboarding = undefined → MAIN MENU
    ├─ ⚙️ Профиль → show profile
    │  ├─ ✏️ Изменить → EDIT MODE (isEditing=true, fieldBeingEdited=undefined)
    │  │  ├─ Выбрать поле → (isEditing=true, fieldBeingEdited="age/...")
    │  │  │  ├─ Диапазон → (selectedRange={...})
    │  │  │  │  ├─ ⬅️ → (selectedRange=undefined)
    │  │  │  │  └─ Число → PATCH + меню
    │  │  │  ├─ ⬅️ → (fieldBeingEdited=undefined)
    │  │  │  └─ Пол/Цель → PATCH + меню
    │  │  └─ ⬅️ → (isEditing=false) → MAIN MENU
    │  └─ Закрыть → MAIN MENU
    └─ 🥗 Посчитать калории → CALORIES MODE
       ├─ Фото → POST /food-analysis
       ├─ Текст → POST /food-analysis
       └─ Результат → MAIN MENU
```

---

## 🔍 Инструменты отладки

### Логирование при каждом шаге:
```typescript
this.logger.debug(`[State] EditMode: ${JSON.stringify(userState.editMode)}`);
this.logger.debug(`[State] SelectedRange: ${JSON.stringify(userState.selectedRange)}`);
this.logger.debug(`[State] Onboarding: ${JSON.stringify(userState.onboarding)}`);
```

### Проверка приоритета обработчиков:
```
Текст "⬅️ Назад" во время редактирования
  ├─ Логируем: "Text message caught by EDIT MODE handler"
  ├─ Проверяем: условие editMode.isEditing === true
  └─ Не должно достичь: sendFoodAnalysisRequest()
```

### Проверка API запросов:
```
Ищем в логах:
[API Request] PATCH /profile/{telegramId}
[API Payload] {field: value}
[API Response] Status: 200

Не должно быть:
[API Request] POST /food-analysis/analyze
[API Payload] {"mode":..., "text":"⬅️ Назад"}
```
