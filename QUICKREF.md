# ⚡ Быстрая справка EatBot

## 🎯 Выберите свою задачу

### 🆘 У меня возник вопрос...

#### "Как начать работу с этим проектом?"
→ [README-FIRST.md](README-FIRST.md) или [DOCS-INDEX.md](DOCS-INDEX.md)

#### "Что было исправлено и почему?"
→ [BUG-FIX-REPORT.md](BUG-FIX-REPORT.md)

#### "Какой статус проекта?"
→ [PROJECT-STATUS.md](PROJECT-STATUS.md)

#### "Как тестировать этот проект?"
→ [TEST-CHECKLIST.md](TEST-CHECKLIST.md)

#### "Как работает режим редактирования профиля?"
→ [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md)

#### "Какие API endpoints доступны?"
→ [API-REFERENCE.md](API-REFERENCE.md)

#### "Как интегрировать backend?"
→ [API-REFERENCE.md](API-REFERENCE.md) + [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md)

---

## 👥 Я работаю в роли...

### Project Manager / Leed / Stakeholder
```
Читайте: [PROJECT-STATUS.md](PROJECT-STATUS.md)
Примерно: 10 минут чтения
Получите: Полный статус и готовность к тестированию
```

### QA / Тестировщик
```
Используйте: [TEST-CHECKLIST.md](TEST-CHECKLIST.md)
Примерно: Проверьте все пункты (несколько часов)
Получите: Уверенность что все работает
```

### Frontend Developer
```
Смотрите: [API-REFERENCE.md](API-REFERENCE.md) + [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md)
Примерно: 30 минут
Получите: Все нужно для интеграции
```

### Backend Developer
```
Основное: [API-REFERENCE.md](API-REFERENCE.md) + [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md)
Примерно: 45 минут
Получите: Полное понимание требований и потоков
```

### DevOps / Операционист
```
Нужно: [SETUP.md](SETUP.md) + [API-REFERENCE.md](API-REFERENCE.md) раздел "Конфигурация"
Примерно: 20 минут
Получите: Как развернуть в production
```

---

## 📚 Список всех документов

| Приоритет | Файл | Для кого | Описание |
|-----------|------|---------|---------|
| 🔴 1 | [README-FIRST.md](README-FIRST.md) | Все | Начните отсюда! |
| 🔴 1 | [DOCS-INDEX.md](DOCS-INDEX.md) | Все | Индекс всей документации |
| 🟡 2 | [PROJECT-STATUS.md](PROJECT-STATUS.md) | PM/Lead | Статус проекта |
| 🟡 2 | [BUG-FIX-REPORT.md](BUG-FIX-REPORT.md) | Dev | Что было исправлено |
| 🟢 3 | [TEST-CHECKLIST.md](TEST-CHECKLIST.md) | QA | Что тестировать |
| 🟢 3 | [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) | Dev | Архитектура |
| 🟢 3 | [API-REFERENCE.md](API-REFERENCE.md) | Dev | API справочник |
| ⚪ 4 | [SUMMARY.md](SUMMARY.md) | Все | Резюме работы |
| ⚪ | [README.md](README.md) | Все | Исходный README |
| ⚪ | [SETUP.md](SETUP.md) | DevOps | Установка |
| ⚪ | ... другие | ... | ... |

---

## 🔍 Поиск по конкретному вопросу

### "Что это за функция?"

**Мода редактирования профиля**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "🚀 Жизненный цикл состояния редактирования"
- [TEST-CHECKLIST.md](TEST-CHECKLIST.md) раздел "3️⃣ Редактирование профиля"

**Диапазоны выбора (age, height, weight)**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "🔑 Критические флаги состояния"
- [TEST-CHECKLIST.md](TEST-CHECKLIST.md) раздел "4️⃣ Редактирование поля"

**API интеграция**
- [API-REFERENCE.md](API-REFERENCE.md) раздел "👥 Users API"
- [API-REFERENCE.md](API-REFERENCE.md) раздел "📋 Profile API"

**Анализ пищи**
- [API-REFERENCE.md](API-REFERENCE.md) раздел "5️⃣ Анализ пищи"
- [TEST-CHECKLIST.md](TEST-CHECKLIST.md) раздел "5️⃣ Анализ пищи"

---

### "Как работает..."

**Back button в режиме редактирования?**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "🎯 Обработчик текста в режиме редактирования"
- [BUG-FIX-REPORT.md](BUG-FIX-REPORT.md) для полного понимания проблемы

**Расчет UTC offset?**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "TimeZone: 00-23"
- [API-REFERENCE.md](API-REFERENCE.md) раздел "TimeZone (часовой пояс)"

**Валидация входных данных?**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "✅ Валидация при сохранении"
- [API-REFERENCE.md](API-REFERENCE.md) раздел "🔍 Параметры валидации"

**Управление состоянием пользователя?**
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "📦 Структура UserOnboardingState"
- [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "🔄 Потоки текстовых сообщений"

---

### "Где найти..."

**Код бота?**
→ `src/bot/bot.service.ts` (1851 строк)

**Конфигурацию URLs?**
→ `src/config/urls.config.ts`

**Привет на Prisma?**
→ `prisma/schema.prisma`

**Примеры API вызовов?**
→ [API-REFERENCE.md](API-REFERENCE.md) раздел "🧪 cURL примеры"

---

## ⏱️ Быстрый гайд по времени

**Если у вас есть 5 минут:**
- Откройте [README-FIRST.md](README-FIRST.md)

**Если у вас есть 15 минут:**
- Откройте [PROJECT-STATUS.md](PROJECT-STATUS.md)
- Смотрите раздел "✅ Завершено"

**Если у вас есть 30 минут:**
- [DOCS-INDEX.md](DOCS-INDEX.md) - выберите свою роль
- Откройте рекомендуемый документ

**Если у вас есть час:**
- Прочитайте [DOCS-INDEX.md](DOCS-INDEX.md)
- Прочитайте [PROJECT-STATUS.md](PROJECT-STATUS.md)
- Прочитайте [API-REFERENCE.md](API-REFERENCE.md)

**Если у вас есть несколько часов:**
- Пройдите [TEST-CHECKLIST.md](TEST-CHECKLIST.md)

---

## 🚀 Следующие шаги

### Если вы PM/Lead:
1. Откройте [PROJECT-STATUS.md](PROJECT-STATUS.md)
2. Передайте [TEST-CHECKLIST.md](TEST-CHECKLIST.md) тестировщикам
3. Держите [API-REFERENCE.md](API-REFERENCE.md) готовым для backend команды

### Если вы QA:
1. Откройте [TEST-CHECKLIST.md](TEST-CHECKLIST.md)
2. Получите Telegram BOT TOKEN у PM
3. Запустите все сценарии по чек-листу
4. Логируйте результаты в [TEST-CHECKLIST.md](TEST-CHECKLIST.md)

### Если вы Dev:
1. Откройте [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md)
2. Откройте [API-REFERENCE.md](API-REFERENCE.md)
3. Начните интеграцию соответствующей части
4. Используйте cURL примеры для тестирования

### Если вы DevOps:
1. Читайте [SETUP.md](SETUP.md)
2. Читайте [API-REFERENCE.md](API-REFERENCE.md) раздел "⚙️ Конфигурация"
3. Настройте окружение для production

---

## 🆘 Решение проблем

| Проблема | Решение |
|----------|---------|
| "Не знаю с чего начать" | → [README-FIRST.md](README-FIRST.md) |
| "Не знаю что тестировать" | → [TEST-CHECKLIST.md](TEST-CHECKLIST.md) |
| "Не понимаю архитектуру" | → [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) |
| "Не знаю какие API использовать" | → [API-REFERENCE.md](API-REFERENCE.md) |
| "Хочу понять об исправлении" | → [BUG-FIX-REPORT.md](BUG-FIX-REPORT.md) + [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) |
| "Нужен быстрый статус" | → [PROJECT-STATUS.md](PROJECT-STATUS.md) |

---

## 📞 Контакты

При вопросах по документации - проверьте соответствующий раздел в рекомендуемом документе.

Если все еще нет ответа - смотрите [ARCHITECTURE-STATE.md](ARCHITECTURE-STATE.md) раздел "🔍 Инструменты отладки".

---

## ✨ Памятка

> **Главное правило:** Каждый документ специализирован на одну область  
> **На помощь:** Используйте гиперссылки для быстрой навигации  
> **В сложностях:** Начните с [README-FIRST.md](README-FIRST.md) и [DOCS-INDEX.md](DOCS-INDEX.md)

---

**Быстрая справка от**: EatBot Team  
**Дата обновления**: Сегодня  
**Статус**: 🟢 Актуально
