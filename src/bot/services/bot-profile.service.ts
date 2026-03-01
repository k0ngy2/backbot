import { Injectable, Logger } from "@nestjs/common";
import { BotKeyboardService } from "./bot-keyboard.service";
import {
  BotStateManagerService,
  UserOnboardingState,
} from "./bot-state-manager.service";
import { BotApiClientService } from "./bot-api-client.service";
import { BotUtilsService } from "./bot-utils.service";
import { FoodAnalysisService } from "./food-analysis.service";

/**
 * BotProfileService
 * Handles user profile viewing and editing
 */
@Injectable()
export class BotProfileService {
  private readonly logger = new Logger(BotProfileService.name);

  constructor(
    private readonly keyboard: BotKeyboardService,
    private readonly stateManager: BotStateManagerService,
    private readonly apiClient: BotApiClientService,
    private readonly utils: BotUtilsService,
    private readonly foodAnalysis: FoodAnalysisService,
  ) {}

  /**
   * Fetch and display user profile
   */
  async showUserProfile(ctx: any, telegramId: string) {
    try {
      const profile = await this.apiClient.getUserProfile(telegramId);
      const message = this.foodAnalysis.formatUserProfile(profile);

      await ctx.reply(message, {
        parse_mode: "HTML",
        reply_markup: this.keyboard.getEditProfileButton().reply_markup,
      });
    } catch (error) {
      await ctx.reply(
        "❌ Не удалось загрузить профиль. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Enter edit profile mode
   */
  async enterEditMode(ctx: any) {
    this.stateManager.enterEditMode(ctx.from.id);
    await ctx.answerCbQuery();
    await ctx.reply(
      "📝 Выберите, что вы хотите изменить:",
      this.keyboard.getEditProfileMenuKeyboard(),
    );
  }

  /**
   * Handle edit mode responses
   */
  async handleEditModeResponse(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    const fieldBeingEdited = this.stateManager.getEditingField(ctx.from.id);

    // Handle back button
    if (messageText === "⬅️ Назад") {
      await this.handleBackButton(ctx, userState);
      return;
    }

    // Handle field-specific input based on which field is being edited
    if (fieldBeingEdited) {
      await this.handleFieldInput(
        ctx,
        fieldBeingEdited,
        messageText,
        userState,
      );
    }
  }

  private async handleBackButton(ctx: any, userState: UserOnboardingState) {
    if (userState.selectedRange) {
      // Going back from detail selection to range selection
      this.stateManager.clearSelectedRange(ctx.from.id);
      const field = this.stateManager.getEditingField(ctx.from.id);

      if (field === "age") {
        await ctx.reply(
          "Сколько вам лет?\n\n💡 Выберите диапазон или напишите точный возраст",
          this.keyboard.getRangeButtonsKeyboard("age", true),
        );
      } else if (field === "height") {
        await ctx.reply(
          "Какой ваш рост?\n\n💡 Выберите диапазон или напишите точный рост в см",
          this.keyboard.getRangeButtonsKeyboard("height", true),
        );
      } else if (field === "weight") {
        await ctx.reply(
          "Какой ваш вес?\n\n💡 Выберите диапазон или напишите точный вес в кг",
          this.keyboard.getRangeButtonsKeyboard("weight", true),
        );
      }
    } else if (this.stateManager.getEditingField(ctx.from.id)) {
      // Going back to edit menu
      this.stateManager.setEditingField(ctx.from.id);
      this.stateManager.clearSelectedRange(ctx.from.id);

      await ctx.reply(
        "📝 Выберите, что вы хотите изменить:",
        this.keyboard.getEditProfileMenuKeyboard(),
      );
    } else {
      // Going back to main menu
      this.stateManager.exitEditMode(ctx.from.id);

      await ctx.reply(
        "Выберите действие:",
        this.keyboard.getMainMenuKeyboard(),
      );
    }
  }

  private async handleFieldInput(
    ctx: any,
    fieldBeingEdited: string,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (
      fieldBeingEdited === "age" ||
      fieldBeingEdited === "height" ||
      fieldBeingEdited === "weight"
    ) {
      const type = fieldBeingEdited as "age" | "height" | "weight";
      const rangeInfo = this.utils.parseRangeInput(messageText);

      if (rangeInfo.isValid && messageText !== String(parseInt(messageText))) {
        this.stateManager.setSelectedRange(
          ctx.from.id,
          type,
          rangeInfo.min,
          rangeInfo.max,
        );
        const fieldName = this.getFieldDisplayName(type);
        const maxValue = this.getMaxValueForField(type);
        await ctx.reply(
          `Выберите точный ${fieldName} (${rangeInfo.min}-${rangeInfo.max || maxValue}) или напишите свой:`,
          this.keyboard.getDetailButtonsKeyboard(
            type,
            rangeInfo.min,
            rangeInfo.max,
          ),
        );
        return;
      }

      const value = parseInt(messageText);
      let isValid = false;

      if (type === "age") {
        isValid = this.utils.isValidAge(value);
      } else if (type === "height") {
        isValid = this.utils.isValidHeight(value);
      } else if (type === "weight") {
        isValid = this.utils.isValidWeight(value);
      }

      if (isValid) {
        await this.updateUserField(ctx, fieldBeingEdited, value);
        return;
      }
    } else if (fieldBeingEdited === "gender") {
      if (this.utils.isValidGender(messageText)) {
        await this.updateUserField(ctx, "gender", messageText);
        return;
      }
    } else if (fieldBeingEdited === "goal") {
      if (this.utils.isValidGoal(messageText)) {
        await this.updateUserField(ctx, "goal", messageText);
        return;
      }
    } else if (fieldBeingEdited === "activity") {
      if (this.utils.isValidActivity(messageText)) {
        await this.updateUserField(ctx, "activity", messageText);
        return;
      }
    } else if (fieldBeingEdited === "timeZone") {
      const hour = parseInt(messageText);
      if (this.utils.isValidTimezoneHour(hour)) {
        const utcOffset = this.utils.calculateUTCOffset(hour);
        await this.updateUserField(ctx, "timeZone", utcOffset);
        return;
      }
    }

    await ctx.reply(
      "❌ Пожалуйста, выберите из предложенных вариантов или введите корректные данные.",
    );
  }

  /**
   * Update user field via API
   */
  private async updateUserField(ctx: any, field: string, value: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const updateData: any = { [field]: value };

      await this.apiClient.updateUserField(telegramId, updateData);

      await ctx.reply("✅ Изменения сохранены!");

      this.stateManager.setEditingField(ctx.from.id);
      this.stateManager.clearSelectedRange(ctx.from.id);

      await ctx.reply(
        "📝 Выберите, что вы хотите изменить:",
        this.keyboard.getEditProfileMenuKeyboard(),
      );
    } catch (error) {
      await ctx.reply(
        "❌ Не удалось сохранить изменения. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle field selection in edit mode
   */
  async handleFieldSelection(ctx: any, field: string) {
    // Map emoji buttons to field names
    const fieldMap: Record<string, string> = {
      "👤 Возраст": "age",
      "🧬 Пол": "gender",
      "📏 Рост": "height",
      "⚖️ Вес": "weight",
      "🎯 Цель": "goal",
      "💪 Активность": "activity",
      "🕐 Часовой пояс": "timeZone",
    };

    const fieldName = fieldMap[field];
    if (!fieldName) {
      return; // Unknown field
    }

    this.stateManager.setEditingField(ctx.from.id, fieldName as any);

    if (fieldName === "age") {
      await ctx.reply(
        "Сколько вам лет?\n\n💡 Выберите диапазон или напишите точный возраст",
        this.keyboard.getRangeButtonsKeyboard("age", true),
      );
    } else if (fieldName === "gender") {
      await ctx.reply(
        "Какой ваш пол?",
        this.keyboard.getGenderKeyboardWithBack(),
      );
    } else if (fieldName === "height") {
      await ctx.reply(
        "Какой ваш рост?\n\n💡 Выберите диапазон или напишите точный рост в см",
        this.keyboard.getRangeButtonsKeyboard("height", true),
      );
    } else if (fieldName === "weight") {
      await ctx.reply(
        "Какой ваш вес?\n\n💡 Выберите диапазон или напишите точный вес в кг",
        this.keyboard.getRangeButtonsKeyboard("weight", true),
      );
    } else if (fieldName === "goal") {
      await ctx.reply(
        "Какая ваша цель?",
        this.keyboard.getGoalKeyboardWithBack(),
      );
    } else if (fieldName === "activity") {
      await ctx.reply(
        "Какой у вас уровень активности?\n\n" +
          "📍 <b>Минимальная активность</b>\n" +
          "Сидячая работа, почти нет спорта\n\n" +
          "📍 <b>Лёгкая активность</b>\n" +
          "1–2 тренировки в неделю или много ходьбы\n\n" +
          "📍 <b>Средняя активность</b>\n" +
          "3–4 тренировки в неделю\n\n" +
          "📍 <b>Высокая активность</b>\n" +
          "5+ тренировок или физическая работа\n\n" +
          "💡 <i>Если сомневаетесь — выбирайте более низкий уровень.</i>",
        {
          ...this.keyboard.getActivityKeyboardWithBack(),
          parse_mode: "HTML",
        },
      );
    } else if (fieldName === "timeZone") {
      await ctx.reply(
        "🕐 Какой у вас час? (выберите от 0 до 23)\n\n" +
          "Пример: если время 15:43, выберите <b>15</b>",
        {
          ...this.keyboard.getTimezoneKeyboard(),
          parse_mode: "HTML",
        },
      );
    }
  }

  /**
   * Get display name for field
   */
  private getFieldDisplayName(field: "age" | "height" | "weight"): string {
    switch (field) {
      case "age":
        return "возраст";
      case "height":
        return "рост в см";
      case "weight":
        return "вес в кг";
      default:
        return field;
    }
  }

  /**
   * Get max value for field
   */
  private getMaxValueForField(field: "age" | "height" | "weight"): number {
    switch (field) {
      case "age":
        return 100;
      case "height":
        return 250;
      case "weight":
        return 250;
      default:
        return 100;
    }
  }
}
