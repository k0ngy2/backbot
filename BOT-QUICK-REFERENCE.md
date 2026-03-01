# Bot Services Quick Reference

## 🎯 At a Glance

| Service                        | Purpose                     | Key Methods                                                 |
| ------------------------------ | --------------------------- | ----------------------------------------------------------- |
| 🎹 **BotKeyboardService**      | Generate Telegram keyboards | `getMainMenuKeyboard()`, `getGoalKeyboard()`, ...           |
| 🔌 **BotApiClientService**     | External API calls          | `getUserProfile()`, `analyzeFood()`, `updateUserField()`    |
| 💾 **BotStateManagerService**  | Session state               | `getUserState()`, `setUserState()`, `enterEditMode()`       |
| 📋 **BotOnboardingService**    | User registration           | `startOnboarding()`, `handleOnboardingResponse()`           |
| 👤 **BotProfileService**       | Profile management          | `showUserProfile()`, `handleEditModeResponse()`             |
| 🗄️ **BotDatabaseStateService** | Bot state in DB             | `getBotState()`, `toggleBotState()`, `changeBotMode()`      |
| 🧮 **BotUtilsService**         | Validation & parsing        | `isValidAge()`, `parseRangeInput()`, `calculateUTCOffset()` |
| 🍽️ **FoodAnalysisService**     | Data formatting             | `formatFoodAnalysis()`, `formatUserProfile()`               |

## 🚀 Quick Start

### Import a Service

```typescript
import { BotKeyboardService } from './services/bot-keyboard.service';

constructor(private keyboard: BotKeyboardService) {}
```

### Use in a Handler

```typescript
const keyboard = this.keyboard.getMainMenuKeyboard();
await ctx.reply("Choose:", keyboard);
```

## 📚 Service Map

### When you need to...

**Generate UI elements** → Use `BotKeyboardService`

```typescript
this.keyboard.getMainMenuKeyboard();
this.keyboard.getRangeButtonsKeyboard("age");
this.keyboard.getEditProfileMenuKeyboard();
```

**Call external APIs** → Use `BotApiClientService`

```typescript
await this.apiClient.getUserProfile(telegramId);
await this.apiClient.analyzeFood(payload);
await this.apiClient.updateUserField(telegramId, { age: 25 });
```

**Manage user session** → Use `BotStateManagerService`

```typescript
const state = this.stateManager.getUserState(telegramId);
this.stateManager.setOnboardingStep(telegramId, "age");
this.stateManager.enterEditMode(telegramId);
```

**Handle user registration** → Use `BotOnboardingService`

```typescript
await this.onboarding.startOnboarding(ctx, telegramId);
await this.onboarding.handleOnboardingResponse(ctx, text, userState);
```

**Manage user profile** → Use `BotProfileService`

```typescript
await this.profile.showUserProfile(ctx, telegramId);
await this.profile.handleEditModeResponse(ctx, text, userState);
```

**Store bot state in DB** → Use `BotDatabaseStateService`

```typescript
const state = await this.dbState.getBotState();
await this.dbState.toggleBotState(false);
await this.dbState.changeBotMode("test");
```

**Validate data** → Use `BotUtilsService`

```typescript
if (this.utils.isValidAge(age)) { ... }
const range = this.utils.parseRangeInput('18-25')
const offset = this.utils.calculateUTCOffset(15)
```

**Format output** → Use `FoodAnalysisService`

```typescript
const msg = this.foodAnalysis.formatFoodAnalysis(data);
const profile = this.foodAnalysis.formatUserProfile(profile);
```

## 🔄 Common Workflows

### User Registration

```
1. User sends /start
2. BotService.handleStart()
3. BotApiClientService.getOrCreateUser()
4. BotOnboardingService.startOnboarding()
5. [Steps via BotOnboardingService]
6. BotApiClientService.saveUserData()
```

### Analyze Food

```
1. User taps "🥗 Калории"
2. BotService.handleCaloriesCommand()
3. User sends photo/text
4. BotService.handlePhotoMessage/Text()
5. BotApiClientService.analyzeFood()
6. FoodAnalysisService.formatFoodAnalysis()
7. Display result
```

### Edit Profile

```
1. User sends /profile
2. BotService.handleProfileCommand()
3. BotProfileService.showUserProfile()
4. User clicks "Edit"
5. BotProfileService.enterEditMode()
6. [Field editing via BotProfileService]
7. BotApiClientService.updateUserField()
```

## 💡 Tips & Tricks

### Check User State

```typescript
const userState = this.stateManager.getUserState(telegramId);
if (userState?.editMode?.isEditing) {
  // User is editing profile
}
```

### Validate Input

```typescript
// Parse any range input (age, height, weight)
const range = this.utils.parseRangeInput(userInput);
if (range.isValid) {
  // Show details buttons
}
```

### Format Messages

```typescript
// Always use FoodAnalysisService for consistent formatting
const formatted = this.foodAnalysis.formatUserProfile(profile);
await ctx.reply(formatted, { parse_mode: "HTML" });
```

### Handle Timezone

```typescript
// Convert user's local hour to UTC offset
const userHour = 15; // 3 PM
const utcOffset = this.utils.calculateUTCOffset(userHour);
// Result: "UTC+5" or similar
```

## 🔍 Debugging

### Check what's in user state

```typescript
const state = this.stateManager.getUserState(telegramId);
console.log("User state:", state);
// {
//   mode: 'deployment',
//   onboarding: { step: 'age', ... },
//   editMode: { isEditing: false }
// }
```

### Trace API calls

All API clients log requests/responses:

```
[API Request] GET /users/by-telegram/123456
[API Response] Status: 200, User found
[API Data] { id: ..., age: 25, ... }
```

### Test validation

```typescript
this.utils.isValidAge(150); // false
this.utils.isValidHeight(175); // true
this.utils.isValidWeight(70); // true
```

## 🛠️ Adding New Features

### Example: Add "Weekly Stats" button

1. Add keyboard in `BotKeyboardService`:

```typescript
getStatsButton() {
  return Markup.keyboard([["📊 Weekly Stats"]]).resize();
}
```

2. Create handler in `BotService`:

```typescript
this.telegraf.hears("📊 Weekly Stats", this.handleStats.bind(this));
```

3. Implement logic using services:

```typescript
private async handleStats(ctx: any) {
  const profile = await this.apiClient.getUserProfile(telegramId);
  const msg = this.foodAnalysis.formatUserProfile(profile);
  await ctx.reply(msg, { parse_mode: 'HTML' });
}
```

## 📋 File Locations

```
src/bot/
├── bot.service.ts                    ← Main coordinator
├── bot.controller.ts                 ← REST endpoints
├── bot.gateway.ts                    ← WebSocket
├── bot.module.ts                     ← Dependency setup
└── services/
    ├── bot-keyboard.service.ts       ← UI generation
    ├── bot-api-client.service.ts     ← API calls
    ├── bot-state-manager.service.ts  ← Session state
    ├── bot-onboarding.service.ts     ← Registration
    ├── bot-profile.service.ts        ← Profile mgmt
    ├── bot-database-state.service.ts ← DB state
    ├── bot-utils.service.ts          ← Helpers
    ├── food-analysis.service.ts      ← Formatting
    └── index.ts                      ← Exports
```

## 🎓 Architecture Pattern

This refactoring uses the **Coordinator Pattern**:

```
           BotService
       (Main Coordinator)
              │
     ┌────────┼────────┐
     │        │        │
  Service1  Service2  Service3
```

Each service is independent and can be:

- ✅ Tested in isolation
- ✅ Reused elsewhere
- ✅ Modified without affecting others
- ✅ Swapped for alternatives

## 🚦 Latest Service Versions

- **BotService**: May 22, 2026 - Refactored coordinator
- **All Services**: Feb 22, 2026 - Initial creation
- **BotModule**: Feb 22, 2026 - Updated with all services

---

**Status**: ✅ Production Ready
**Test Coverage**: ⏳ Recommended (unit tests for each service)
**Documentation**: ✅ Complete
