# Bot Service Usage Examples

## Overview

This document provides practical examples of how to use the refactored bot services.

---

## 1. BotKeyboardService

### Generate Main Menu

```typescript
import { BotKeyboardService } from "./services/bot-keyboard.service";

export class MyController {
  constructor(private keyboard: BotKeyboardService) {}

  async showMenu(ctx: any) {
    await ctx.reply("Choose an action:", this.keyboard.getMainMenuKeyboard());
  }
}
```

### Generate Goal Selection Keyboard

```typescript
async showGoalSelection(ctx: any) {
  await ctx.reply(
    'What is your fitness goal?',
    this.keyboard.getGoalKeyboard()
  );
}
```

### Generate Range Buttons

```typescript
async showAgeRanges(ctx: any) {
  await ctx.reply(
    'Select your age range:',
    this.keyboard.getRangeButtonsKeyboard('age')
  );
}
```

---

## 2. BotApiClientService

### Check if User Exists

```typescript
import { BotApiClientService } from "./services/bot-api-client.service";

export class MyService {
  constructor(private apiClient: BotApiClientService) {}

  async verifyUser(telegramId: string): Promise<boolean> {
    return await this.apiClient.checkUserExists(telegramId);
  }
}
```

### Get User Profile

```typescript
async getUserData(telegramId: string) {
  try {
    const profile = await this.apiClient.getUserProfile(telegramId);
    console.log('User profile:', profile);
    return profile;
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    throw error;
  }
}
```

### Update User Profile Field

```typescript
async updateUserAge(telegramId: string, newAge: number) {
  try {
    await this.apiClient.updateUserField(telegramId, { age: newAge });
    return { success: true };
  } catch (error) {
    console.error('Failed to update age:', error);
    throw error;
  }
}
```

### Analyze Food

```typescript
async analyzeFood(imageUrl: string, description: string, mode: string) {
  try {
    const payload = {
      mode,
      imageUrl,
      text: description,
    };
    const result = await this.apiClient.analyzeFood(payload);
    return result;
  } catch (error) {
    console.error('Analysis failed:', error);
    throw error;
  }
}
```

---

## 3. BotStateManagerService

### Manage User State

```typescript
import { BotStateManagerService } from "./services/bot-state-manager.service";

export class MyService {
  constructor(private stateManager: BotStateManagerService) {}

  // Get user state
  getUserState(telegramId: number) {
    return this.stateManager.getUserState(telegramId);
  }

  // Create new onboarding state
  startUserOnboarding(telegramId: number, mode: string) {
    const state = this.stateManager.createOnboardingState(mode);
    this.stateManager.setUserState(telegramId, state);
  }

  // Update specific field in onboarding
  setUserAge(telegramId: number, age: number) {
    this.stateManager.updateOnboardingData(telegramId, { age });
  }

  // Enter edit mode
  beginEditing(telegramId: number) {
    this.stateManager.enterEditMode(telegramId);
  }

  // Exit edit mode
  finishEditing(telegramId: number) {
    this.stateManager.exitEditMode(telegramId);
  }

  // Set which field is being edited
  editField(telegramId: number, field: string) {
    this.stateManager.setEditingField(telegramId, field as any);
  }

  // Clear state when done
  cleanup(telegramId: number) {
    this.stateManager.deleteUserState(telegramId);
  }
}
```

---

## 4. BotOnboardingService

### Start Onboarding

```typescript
import { BotOnboardingService } from "./services/bot-onboarding.service";

export class OnboardingController {
  constructor(private onboarding: BotOnboardingService) {}

  async startRegister(ctx: any, telegramId: string) {
    await this.onboarding.startOnboarding(ctx, telegramId);
    // This initiates the welcome step
  }

  async handleUserResponse(ctx: any, messageText: string, userState: any) {
    await this.onboarding.handleOnboardingResponse(ctx, messageText, userState);
    // Automatically routes to the correct step handler
  }
}
```

---

## 5. BotProfileService

### Show User Profile

```typescript
import { BotProfileService } from "./services/bot-profile.service";

export class ProfileController {
  constructor(private profile: BotProfileService) {}

  async viewProfile(ctx: any, telegramId: string) {
    await this.profile.showUserProfile(ctx, telegramId);
    // Displays profile with progress bars and edit button
  }

  async startEditing(ctx: any) {
    await this.profile.enterEditMode(ctx);
    // Shows edit menu with field options
  }

  async processEditInput(ctx: any, input: string, userState: any) {
    await this.profile.handleEditModeResponse(ctx, input, userState);
    // Validates and processes field edits
  }

  async editSpecificField(ctx: any, field: string) {
    await this.profile.handleFieldSelection(ctx, field);
    // Shows appropriate keyboard for the field
  }
}
```

---

## 6. BotDatabaseStateService

### Manage Bot State

```typescript
import { BotDatabaseStateService } from "./services/bot-database-state.service";

export class ControlPanel {
  constructor(private dbState: BotDatabaseStateService) {}

  async getCurrentState() {
    return await this.dbState.getBotState();
    // Returns { isEnabled: boolean, mode: string }
  }

  async toggleBot(enabled: boolean) {
    const newState = await this.dbState.toggleBotState(enabled);
    return newState;
  }

  async switchMode(mode: "deployment" | "test") {
    const newState = await this.dbState.changeBotMode(mode);
    return newState;
  }

  async initialize() {
    const bot = await this.dbState.initBotState();
    console.log("Bot initialized:", bot);
  }
}
```

---

## 7. BotUtilsService

### Validate and Calculate

```typescript
import { BotUtilsService } from "./services/bot-utils.service";

export class ValidationHelper {
  constructor(private utils: BotUtilsService) {}

  // Validation examples
  validateAge(age: number): boolean {
    return this.utils.isValidAge(age); // 1-120
  }

  validateHeight(height: number): boolean {
    return this.utils.isValidHeight(height); // 100-250 cm
  }

  validateWeight(weight: number): boolean {
    return this.utils.isValidWeight(weight); // 20-250 kg
  }

  validateGender(gender: string): boolean {
    return this.utils.isValidGender(gender); // "М" or "Ж"
  }

  // Parse range input
  parseUserRange(input: string) {
    // "18-25" → { min: 18, max: 25, isValid: true }
    // "50+" → { min: 50, isValid: true }
    // "<13" → { min: 1, max: 13, isValid: true }
    return this.utils.parseRangeInput(input);
  }

  // Calculate timezone
  getUTCOffset(localHour: number): string {
    // Input: 15 (3 PM)
    // Output: "UTC+5" or similar
    return this.utils.calculateUTCOffset(localHour);
  }

  // Build analysis payload
  prepareAnalysisPayload(imageUrl: string | null, text: string, mode: string) {
    return this.utils.buildFoodAnalysisPayload(imageUrl, text, mode);
  }
}
```

---

## 8. FoodAnalysisService

### Format Analysis Results

```typescript
import { FoodAnalysisService } from "./services/food-analysis.service";

export class ResultFormatter {
  constructor(private foodAnalysis: FoodAnalysisService) {}

  async displayAnalysis(ctx: any, analysisData: any) {
    const message = this.foodAnalysis.formatFoodAnalysis(analysisData);
    // Formats nutrition data into readable message:
    // 🍽 Chicken Salad (~350г)
    // 🔥 Калории: 450 ккал
    // 🥩 Белки: 35.5 г
    // 🥑 Жиры: 18.2 г
    // 🥖 Углеводы: 12.8 г
    await ctx.reply(message, { parse_mode: "HTML" });
  }

  async displayProfile(ctx: any, profile: any) {
    const message = this.foodAnalysis.formatUserProfile(profile);
    // Formats profile with progress bars
    await ctx.reply(message, { parse_mode: "HTML" });
  }

  async displayOnboardingComplete(ctx: any, apiResponse: any) {
    const message =
      this.foodAnalysis.formatOnboardingCompletionMessage(apiResponse);
    await ctx.reply(message, { parse_mode: "HTML" });
  }

  drawProgressBar(percent: number): string {
    // percent: 75 → "███████████████░░░░"
    return this.foodAnalysis.getProgressBar(percent);
  }
}
```

---

## Complete Example: Adding a New Feature

### Scenario: Add a "Stats" button that shows weekly progress

```typescript
import { Injectable } from "@nestjs/common";
import { BotKeyboardService } from "./services/bot-keyboard.service";
import { BotApiClientService } from "./services/bot-api-client.service";
import { FoodAnalysisService } from "./services/food-analysis.service";

@Injectable()
export class StatsService {
  constructor(
    private keyboard: BotKeyboardService,
    private apiClient: BotApiClientService,
    private formatter: FoodAnalysisService,
  ) {}

  async showWeeklyStats(ctx: any, telegramId: string) {
    try {
      // Get user profile with stats
      const profile = await this.apiClient.getUserProfile(telegramId);

      // Format the profile data (includes progress)
      const message = this.formatter.formatUserProfile(profile);

      await ctx.reply(message, { parse_mode: "HTML" });
    } catch (error) {
      await ctx.reply("❌ Failed to load stats. Please try again.");
    }
  }
}
```

Then wire it up in BotService:

```typescript
// In BotService
this.telegraf.hears(['📊 Stats', '/stats'], this.handleStatsCommand.bind(this));

private async handleStatsCommand(ctx: any) {
  const telegramId = ctx.from.id.toString();
  await this.stats.showWeeklyStats(ctx, telegramId);
}
```

---

## Testing Example

```typescript
import { Test } from "@nestjs/testing";
import { BotUtilsService } from "./bot-utils.service";

describe("BotUtilsService", () => {
  let service: BotUtilsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [BotUtilsService],
    }).compile();

    service = module.get<BotUtilsService>(BotUtilsService);
  });

  describe("parseRangeInput", () => {
    it("should parse dash range", () => {
      const result = service.parseRangeInput("18-25");
      expect(result).toEqual({ min: 18, max: 25, isValid: true });
    });

    it("should parse plus range", () => {
      const result = service.parseRangeInput("50+");
      expect(result).toEqual({ min: 50, isValid: true });
    });

    it("should parse less than range", () => {
      const result = service.parseRangeInput("<13");
      expect(result).toEqual({ min: 1, max: 13, isValid: true });
    });

    it("should invalidate bad input", () => {
      const result = service.parseRangeInput("invalid");
      expect(result.isValid).toBe(false);
    });
  });

  describe("validation", () => {
    it("should validate age", () => {
      expect(service.isValidAge(25)).toBe(true);
      expect(service.isValidAge(150)).toBe(false);
    });

    it("should validate height", () => {
      expect(service.isValidHeight(175)).toBe(true);
      expect(service.isValidHeight(50)).toBe(false);
    });

    it("should validate weight", () => {
      expect(service.isValidWeight(70)).toBe(true);
      expect(service.isValidWeight(10)).toBe(false);
    });
  });
});
```
