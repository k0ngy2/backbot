# Bot Service Refactoring Documentation

## Overview

The bot service has been refactored from a monolithic 1872-line file into a modular architecture with separated concerns. Each service has a specific responsibility, making the code more maintainable, testable, and scalable.

## Architecture

```
bot/
├── bot.service.ts                 # Main coordinator (coordinator pattern)
├── bot.controller.ts              # REST API endpoints
├── bot.gateway.ts                 # WebSocket gateway
├── bot.module.ts                  # Module definition with all dependencies
└── services/                      # Service layer
    ├── index.ts                   # Central export point
    ├── bot-keyboard.service.ts    # Keyboard and button generation
    ├── bot-api-client.service.ts  # External API communication
    ├── bot-state-manager.service.ts # User state management
    ├── bot-onboarding.service.ts  # User onboarding flow
    ├── bot-profile.service.ts     # User profile management
    ├── bot-database-state.service.ts # Bot state in database
    ├── bot-utils.service.ts       # Utility functions
    └── food-analysis.service.ts   # Food analysis formatting
```

## Service Descriptions

### 1. BotService (Main Coordinator)

**File:** `bot.service.ts`
**Responsibility:** Orchestrates all services and handles Telegram bot initialization
**Key Methods:**

- `onModuleInit()` - Initializes the bot
- `handleStart()` - Processes /start command
- `handleCaloriesCommand()` - Processes calorie analysis requests
- `handleProfileCommand()` - Shows user profile
- `handleTextMessage()` - Routes text messages to appropriate handlers
- `handlePhotoMessage()` - Processes photo uploads
- `sendFoodAnalysis()` - Coordinates food analysis

### 2. BotKeyboardService

**File:** `services/bot-keyboard.service.ts`
**Responsibility:** Generates all Telegram keyboards and buttons
**Key Methods:**

- `getMainMenuKeyboard()` - Main menu keyboard
- `getGenderKeyboard()` - Gender selection
- `getGoalKeyboard()` - Goal selection
- `getActivityKeyboard()` - Activity level selection
- `getTimezoneKeyboard()` - Timezone selection
- `getRangeButtonsKeyboard()` - Range selection buttons
- `getEditProfileMenuKeyboard()` - Edit profile menu

### 3. BotApiClientService

**File:** `services/bot-api-client.service.ts`
**Responsibility:** Handles all external API communication
**Key Methods:**

- `getOrCreateUser()` - Fetch or create user from API
- `checkUserExists()` - Verify user existence
- `saveUserData()` - Save new user to API
- `getUserProfile()` - Fetch user profile
- `updateUserField()` - Update specific profile field
- `analyzeFood()` - Send food analysis request

### 4. BotStateManagerService

**File:** `services/bot-state-manager.service.ts`
**Responsibility:** Manages user session state (in-memory)
**Key Methods:**

- `getUserState()` - Retrieve user state
- `setUserState()` - Set user state
- `updateUserState()` - Merge with existing state
- `enterEditMode()` - Enter profile editing mode
- `setOnboardingStep()` - Update onboarding step
- `setEditingField()` - Set currently edited field

### 5. BotOnboardingService

**File:** `services/bot-onboarding.service.ts`
**Responsibility:** Manages the complete user onboarding flow
**Key Methods:**

- `startOnboarding()` - Begin onboarding process
- `handleOnboardingResponse()` - Process each onboarding step
- `handleWelcomeStep()` through `handleTimezoneStep()` - Step handlers

### 6. BotProfileService

**File:** `services/bot-profile.service.ts`
**Responsibility:** Handles user profile viewing and editing
**Key Methods:**

- `showUserProfile()` - Display user profile with progress
- `enterEditMode()` - Start profile editing mode
- `handleEditModeResponse()` - Process edit mode input
- `handleFieldSelection()` - Show appropriate keyboard for field
- `updateUserField()` - Update field and save to API

### 7. BotDatabaseStateService

**File:** `services/bot-database-state.service.ts`
**Responsibility:** Manages bot state in the database
**Key Methods:**

- `initBotState()` - Initialize bot state from database
- `getBotState()` - Get current bot state
- `toggleBotState()` - Enable/disable bot
- `changeBotMode()` - Switch deployment/test mode

### 8. BotUtilsService

**File:** `services/bot-utils.service.ts`
**Responsibility:** Utility functions for validation and calculations
**Key Methods:**

- `calculateUTCOffset()` - Calculate UTC offset from local time
- `parseRangeInput()` - Parse range strings ("18-25", "50+", etc.)
- `isValidAge/Height/Weight()` - Validation methods
- `buildFoodAnalysisPayload()` - Build API payload

### 9. FoodAnalysisService

**File:** `services/food-analysis.service.ts`
**Responsibility:** Formats analysis results and user data for display
**Key Methods:**

- `formatFoodAnalysis()` - Format nutrient data into readable message
- `formatUserProfile()` - Format user profile with progress bars
- `formatOnboardingCompletionMessage()` - Format completion message
- `getProgressBar()` - Generate ASCII progress visualization

## Data Flow

### User Registration (Onboarding)

```
User -> /start -> BotService
-> BotApiClientService.getOrCreateUser()
-> BotOnboardingService.startOnboarding()
-> [Step-by-step onboarding]
-> BotApiClientService.saveUserData()
-> BotDatabaseStateService updates bot state
```

### Food Analysis

```
User sends photo/text -> BotService.handlePhotoMessage/Text
-> BotApiClientService.analyzeFood()
-> FoodAnalysisService.formatFoodAnalysis()
-> Display result to user
```

### Profile Editing

```
User clicks "Edit" -> BotService.handleEditProfileAction()
-> BotProfileService.enterEditMode()
-> [Field-by-field editing]
-> BotApiClientService.updateUserField()
-> BotProfileService displays updated menu
```

## Benefits of the Refactoring

1. **Separation of Concerns**: Each service has a single responsibility
2. **Testability**: Services can be tested independently
3. **Reusability**: Services can be reused across different modules
4. **Maintainability**: Changes to specific functionality are isolated
5. **Scalability**: Easy to add new features without modifying existing code
6. **Readability**: Code is organized logically and easier to understand

## Migration Guide

If you were using methods from the old monolithic BotService:

- UI generation → Use `BotKeyboardService`
- API calls → Use `BotApiClientService`
- User state → Use `BotStateManagerService`
- Onboarding logic → Use `BotOnboardingService`
- Profile operations → Use `BotProfileService`
- Calculations/validation → Use `BotUtilsService`
- Data formatting → Use `FoodAnalysisService`

## Example Usage

```typescript
// In a controller or another service
constructor(
  private botKeyboard: BotKeyboardService,
  private apiClient: BotApiClientService,
  private stateManager: BotStateManagerService,
) {}

async someMethod() {
  // Get user state
  const userState = this.stateManager.getUserState(telegramId);

  // Fetch user profile
  const profile = await this.apiClient.getUserProfile(telegramId);

  // Generate keyboard
  const keyboard = this.botKeyboard.getMainMenuKeyboard();
}
```

## Future Improvements

1. Add comprehensive unit tests for each service
2. Implement service caching for frequently accessed data
3. Add rate limiting and request queuing
4. Implement proper logging aggregation
5. Add monitoring and metrics collection
