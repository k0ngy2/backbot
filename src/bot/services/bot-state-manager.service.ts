import { Injectable } from "@nestjs/common";
import { Logger } from "@nestjs/common";

export interface UserOnboardingState {
  mode: string;
  instructionMessageId?: number;
  currentFoodAnalysis?: {
    mealName: string;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    nutrition?: {
      per_100g?: {
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
      };
      total?: { calories: number; protein: number; fat: number; carbs: number };
    };
  };
  selectedMealType?: "Завтрак" | "Обед" | "Ужин" | "Перекус";
  selectedAction?: "📔 Добавить в дневник" | "➡️ Продолжить";
  diaryFlow?: {
    step?: "selectingMealType" | "selectingAction";
  };
  historyFlow?: {
    step?: "selectingYear" | "selectingMonth" | "selectingDay";
    startingStep?: "selectingYear" | "selectingMonth" | "selectingDay";
    availableYears?: number[];
    availableMonths?: number[];
    availableDays?: number[];
    selectedYear?: number;
    selectedMonth?: number;
    selectedDay?: number;
  };
  currentDiary?: any[];
  currentHistory?: any[];
  onboarding?: {
    step:
      | "referralCode"
      | "referralCodeInput"
      | "welcome"
      | "gender"
      | "age"
      | "height"
      | "weight"
      | "goal"
      | "activity"
      | "timezone"
      | "complete";
    referralCode?: string;
    gender?: string;
    age?: number;
    height?: number;
    weight?: number;
    goal?: string;
    activity?: string;
    timeZone?: string;
  };
  selectedRange?: {
    type?: "age" | "height" | "weight";
    min?: number;
    max?: number;
  };
  editMode?: {
    isEditing: boolean;
    fieldBeingEdited?:
      | "age"
      | "height"
      | "weight"
      | "gender"
      | "goal"
      | "activity"
      | "timeZone";
    previousStep?: string;
  };
}

/**
 * BotStateManagerService
 * Manages user state throughout the bot session
 */
@Injectable()
export class BotStateManagerService {
  private userStates: Map<number, UserOnboardingState> = new Map();
  private readonly logger = new Logger(BotStateManagerService.name);

  /**
   * Get user state by telegram ID
   */
  getUserState(telegramId: number): UserOnboardingState | undefined {
    return this.userStates.get(telegramId);
  }

  /**
   * Set user state
   */
  setUserState(telegramId: number, state: UserOnboardingState): void {
    this.userStates.set(telegramId, state);
  }

  /**
   * Update user state (merge with existing)
   */
  updateUserState(
    telegramId: number,
    updates: Partial<UserOnboardingState>,
  ): UserOnboardingState {
    const existing = this.userStates.get(telegramId) || { mode: "deployment" };
    const updated = { ...existing, ...updates };
    this.userStates.set(telegramId, updated);
    return updated;
  }

  /**
   * Delete user state
   */
  deleteUserState(telegramId: number): void {
    this.userStates.delete(telegramId);
  }

  /**
   * Clear all user states
   */
  clearAllStates(): void {
    this.userStates.clear();
  }

  /**
   * Create new onboarding state
   */
  createOnboardingState(mode: string): UserOnboardingState {
    return {
      mode,
      onboarding: {
        step: "referralCode",
      },
    };
  }

  /**
   * Create new main menu state
   */
  createMainMenuState(mode: string): UserOnboardingState {
    return {
      mode,
    };
  }

  /**
   * Set instruction message ID
   */
  setInstructionMessageId(telegramId: number, messageId: number): void {
    let state = this.getUserState(telegramId);
    if (!state) {
      state = { mode: "deployment" };
      this.setUserState(telegramId, state);
      this.logger.debug(
        `Created new state for user ${telegramId} when setting instruction message`,
      );
    }
    state.instructionMessageId = messageId;
    this.logger.log(
      `[STATE UPDATE] Set instruction message ${messageId} for user ${telegramId}`,
    );
    this.logger.debug(`Updated state: ${JSON.stringify(state)}`);
  }

  /**
   * Get instruction message ID and clear it
   */
  clearInstructionMessageId(telegramId: number): number | undefined {
    const state = this.getUserState(telegramId);
    if (state && state.instructionMessageId) {
      const messageId = state.instructionMessageId;
      delete state.instructionMessageId;
      return messageId;
    }
    return undefined;
  }

  /**
   * Enter edit mode
   */
  enterEditMode(telegramId: number): void {
    const state = this.getUserState(telegramId);
    if (state) {
      state.editMode = {
        isEditing: true,
        previousStep: "profile",
      };
    }
  }

  /**
   * Exit edit mode
   */
  exitEditMode(telegramId: number): void {
    const state = this.getUserState(telegramId);
    if (state) {
      state.editMode = { isEditing: false };
      state.selectedRange = undefined;
    }
  }

  /**
   * Set currently edited field
   */
  setEditingField(
    telegramId: number,
    field?:
      | "age"
      | "height"
      | "weight"
      | "gender"
      | "goal"
      | "activity"
      | "timeZone",
  ): void {
    const state = this.getUserState(telegramId);
    if (state && state.editMode) {
      state.editMode.fieldBeingEdited = field;
    }
  }

  /**
   * Get currently edited field
   */
  getEditingField(
    telegramId: number,
  ):
    | "age"
    | "height"
    | "weight"
    | "gender"
    | "goal"
    | "activity"
    | "timeZone"
    | undefined {
    const state = this.getUserState(telegramId);
    return state?.editMode?.fieldBeingEdited;
  }

  /**
   * Set selected range
   */
  setSelectedRange(
    telegramId: number,
    type: "age" | "height" | "weight",
    min: number,
    max?: number,
  ): void {
    const state = this.getUserState(telegramId);
    if (state) {
      state.selectedRange = { type, min, max };
    }
  }

  /**
   * Clear selected range
   */
  clearSelectedRange(telegramId: number): void {
    const state = this.getUserState(telegramId);
    if (state) {
      state.selectedRange = undefined;
    }
  }

  /**
   * Get onboarding step
   */
  getOnboardingStep(telegramId: number): string | undefined {
    return this.getUserState(telegramId)?.onboarding?.step;
  }

  /**
   * Set onboarding step
   */
  setOnboardingStep(
    telegramId: number,
    step:
      | "referralCode"
      | "referralCodeInput"
      | "welcome"
      | "gender"
      | "age"
      | "height"
      | "weight"
      | "goal"
      | "activity"
      | "timezone"
      | "complete",
  ): void {
    const state = this.getUserState(telegramId);
    if (state && state.onboarding) {
      state.onboarding.step = step;
    }
  }

  /**
   * Update onboarding data
   */
  updateOnboardingData(telegramId: number, data: Record<string, any>): void {
    const state = this.getUserState(telegramId);
    if (state && state.onboarding) {
      Object.assign(state.onboarding, data);
    }
  }

  /**
   * Get full onboarding data
   */
  getOnboardingData(telegramId: number): any {
    return this.getUserState(telegramId)?.onboarding;
  }
}
