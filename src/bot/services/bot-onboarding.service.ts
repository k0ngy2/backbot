import { Injectable, Logger } from "@nestjs/common";
import { BotKeyboardService } from "./bot-keyboard.service";
import {
  BotStateManagerService,
  UserOnboardingState,
} from "./bot-state-manager.service";
import { BotUtilsService } from "./bot-utils.service";
import { BotApiClientService } from "./bot-api-client.service";
import { FoodAnalysisService } from "./food-analysis.service";

/**
 * BotOnboardingService
 * Handles user onboarding flow
 */
@Injectable()
export class BotOnboardingService {
  private readonly logger = new Logger(BotOnboardingService.name);

  constructor(
    private readonly keyboard: BotKeyboardService,
    private readonly stateManager: BotStateManagerService,
    private readonly utils: BotUtilsService,
    private readonly apiClient: BotApiClientService,
    private readonly foodAnalysis: FoodAnalysisService,
  ) {}

  /**
   * Start onboarding process
   */
  async startOnboarding(ctx: any, telegramId: string, referralCode?: string) {
    // Log onboarding start
    const referralInfo = referralCode
      ? `с реф кодом: ${referralCode}`
      : "без реф кода";
    this.logger.log(
      `👤 User ${telegramId} (${ctx.from.username || "no username"}) started onboarding ${referralInfo}`,
    );

    // Determine initial step based on referral code
    const initialStep = referralCode ? "gender" : "referralCode";

    // Create onboarding state with correct initial step
    const userState = this.stateManager.createOnboardingState("deployment");

    // Update the onboarding step and optionally add referral code
    if (userState.onboarding) {
      userState.onboarding.step = initialStep;
      if (referralCode) {
        userState.onboarding.referralCode = referralCode;
      }
    }

    // Set the complete user state
    this.stateManager.setUserState(ctx.from.id, userState);

    if (referralCode) {
      await ctx.reply(
        "👋 Добро пожаловать! Я помогу тебе считать калории и БЖУ по фото 🍽\n\nКакой ваш пол?",
        this.keyboard.getGenderKeyboard(),
      );
    } else {
      await ctx.reply(
        "👋 Добро пожаловать! Я помогу тебе считать калории и БЖУ по фото 🍽\n\n" +
          "У вас есть реферальный код?",
        this.keyboard.getReferralCodeKeyboard(),
      );
    }
  }

  /**
   * Handle onboarding response
   */
  async handleOnboardingResponse(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    const currentStep = userState.onboarding?.step;

    this.logger.debug(
      `[ONBOARDING] User ${ctx.from.id} at step: ${currentStep} | Message: "${messageText}"`,
    );

    switch (currentStep) {
      case "referralCode":
        await this.handleReferralCodeStep(ctx, messageText, userState);
        break;
      case "referralCodeInput":
        await this.handleReferralCodeInputStep(ctx, messageText, userState);
        break;
      case "gender":
        await this.handleGenderStep(ctx, messageText, userState);
        break;
      case "age":
        await this.handleAgeStep(ctx, messageText, userState);
        break;
      case "height":
        await this.handleHeightStep(ctx, messageText, userState);
        break;
      case "weight":
        await this.handleWeightStep(ctx, messageText, userState);
        break;
      case "goal":
        await this.handleGoalStep(ctx, messageText, userState);
        break;
      case "activity":
        await this.handleActivityStep(ctx, messageText, userState);
        break;
      case "timezone":
        await this.handleTimezoneStep(ctx, messageText, userState, ctx.from.id);
        break;
      default:
        this.logger.warn(
          `[ONBOARDING] Unknown step for user ${ctx.from.id}: ${currentStep}`,
        );
        await ctx.reply(
          "❌ Возникла ошибка при обработке вашего ответа. Пожалуйста, попробуйте ещё раз.",
        );
    }
  }

  private async handleReferralCodeStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (messageText === "✅ Ввести реф код") {
      this.stateManager.setOnboardingStep(ctx.from.id, "referralCodeInput");
      await ctx.reply("Введите ваш реферальный код:");
    } else if (messageText === "⏭️ Пропустить") {
      this.logger.log(`⏭️ User ${ctx.from.id} skipped referral code input`);
      this.stateManager.setOnboardingStep(ctx.from.id, "gender");
      await ctx.reply("Какой ваш пол?", this.keyboard.getGenderKeyboard());
    } else {
      await ctx.reply(
        "Пожалуйста, выберите одну из опций:",
        this.keyboard.getReferralCodeKeyboard(),
      );
    }
  }

  private async handleReferralCodeInputStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (messageText === "⬅️ Назад" || messageText === "⏭️ Пропустить") {
      this.stateManager.setOnboardingStep(ctx.from.id, "referralCode");
      await ctx.reply(
        "У вас есть реферальный код?",
        this.keyboard.getReferralCodeKeyboard(),
      );
    } else {
      const referralCode = messageText.trim();
      if (referralCode.length > 0 && referralCode.length <= 100) {
        this.stateManager.updateOnboardingData(ctx.from.id, { referralCode });
        this.logger.log(
          `📝 User ${ctx.from.id} entered referral code: ${referralCode}`,
        );
        this.stateManager.setOnboardingStep(ctx.from.id, "gender");
        await ctx.reply(
          "✅ Реф код сохранён!\n\nКакой ваш пол?",
          this.keyboard.getGenderKeyboard(),
        );
      } else {
        await ctx.reply(
          "❌ Код некорректен. Пожалуйста, введите правильный реферальный код:",
        );
      }
    }
  }

  private async handleGenderStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    this.logger.debug(
      `[GENDER] User ${ctx.from.id} entered: "${messageText}" | isValid: ${this.utils.isValidGender(messageText)}`,
    );

    if (this.utils.isValidGender(messageText)) {
      this.stateManager.updateOnboardingData(ctx.from.id, {
        gender: messageText,
      });
      this.stateManager.setOnboardingStep(ctx.from.id, "age");
      await ctx.reply(
        "Сколько вам лет?\n\n💡 Выберите диапазон или напишите точный возраст",
        this.keyboard.getRangeButtonsKeyboard("age"),
      );
    } else {
      await ctx.reply(
        "Пожалуйста, выберите М или Ж",
        this.keyboard.getGenderKeyboard(),
      );
    }
  }

  private async handleAgeStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (messageText === "⬅️ Назад") {
      if (userState.selectedRange) {
        this.stateManager.clearSelectedRange(ctx.from.id);
        await ctx.reply(
          "Сколько вам лет?\n\n💡 Выберите диапазон или напишите точный возраст",
          this.keyboard.getRangeButtonsKeyboard("age"),
        );
      } else {
        this.stateManager.setOnboardingStep(ctx.from.id, "gender");
        await ctx.reply("Какой ваш пол?", this.keyboard.getGenderKeyboard());
      }
      return;
    }

    const rangeInfo = this.utils.parseRangeInput(messageText);
    if (rangeInfo.isValid && messageText !== String(parseInt(messageText))) {
      // It's a range, show detail buttons
      this.stateManager.setSelectedRange(
        ctx.from.id,
        "age",
        rangeInfo.min,
        rangeInfo.max,
      );
      await ctx.reply(
        `Выберите точный возраст (${rangeInfo.min}-${rangeInfo.max || "∞"}) или напишите свой:`,
        this.keyboard.getDetailButtonsKeyboard(
          "age",
          rangeInfo.min,
          rangeInfo.max,
        ),
      );
      return;
    }

    // Direct number input
    const age = parseInt(messageText);
    if (this.utils.isValidAge(age)) {
      this.stateManager.updateOnboardingData(ctx.from.id, { age });
      this.stateManager.clearSelectedRange(ctx.from.id);
      this.stateManager.setOnboardingStep(ctx.from.id, "height");
      await ctx.reply(
        "Какой ваш рост?\n\n💡 Выберите диапазон или напишите точный рост в см",
        this.keyboard.getRangeButtonsKeyboard("height"),
      );
    } else {
      await ctx.reply(
        "❌ Пожалуйста, введите корректный возраст (число от 1 до 120) или выберите диапазон",
      );
    }
  }

  private async handleHeightStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (messageText === "⬅️ Назад") {
      if (userState.selectedRange) {
        this.stateManager.clearSelectedRange(ctx.from.id);
        await ctx.reply(
          "Какой ваш рост?\n\n💡 Выберите диапазон или напишите точный рост в см",
          this.keyboard.getRangeButtonsKeyboard("height"),
        );
      } else {
        this.stateManager.setOnboardingStep(ctx.from.id, "age");
        await ctx.reply(
          "Сколько вам лет?\n\n💡 Выберите диапазон или напишите точный возраст",
          this.keyboard.getRangeButtonsKeyboard("age"),
        );
      }
      return;
    }

    const rangeInfo = this.utils.parseRangeInput(messageText);
    if (rangeInfo.isValid && messageText !== String(parseInt(messageText))) {
      this.stateManager.setSelectedRange(
        ctx.from.id,
        "height",
        rangeInfo.min,
        rangeInfo.max,
      );
      await ctx.reply(
        `Выберите точный рост в см (${rangeInfo.min}-${rangeInfo.max || "∞"}) или напишите свой:`,
        this.keyboard.getDetailButtonsKeyboard(
          "height",
          rangeInfo.min,
          rangeInfo.max,
        ),
      );
      return;
    }

    const height = parseInt(messageText);
    if (this.utils.isValidHeight(height)) {
      this.stateManager.updateOnboardingData(ctx.from.id, { height });
      this.stateManager.clearSelectedRange(ctx.from.id);
      this.stateManager.setOnboardingStep(ctx.from.id, "weight");
      await ctx.reply(
        "Какой ваш вес?\n\n💡 Выберите диапазон или напишите точный вес в кг",
        this.keyboard.getRangeButtonsKeyboard("weight"),
      );
    } else {
      await ctx.reply(
        "❌ Пожалуйста, введите корректный рост (число от 100 до 250) или выберите диапазон",
      );
    }
  }

  private async handleWeightStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (messageText === "⬅️ Назад") {
      if (userState.selectedRange) {
        this.stateManager.clearSelectedRange(ctx.from.id);
        await ctx.reply(
          "Какой ваш вес?\n\n💡 Выберите диапазон или напишите точный вес в кг",
          this.keyboard.getRangeButtonsKeyboard("weight"),
        );
      } else {
        this.stateManager.setOnboardingStep(ctx.from.id, "height");
        await ctx.reply(
          "Какой ваш рост?\n\n💡 Выберите диапазон или напишите точный рост в см",
          this.keyboard.getRangeButtonsKeyboard("height"),
        );
      }
      return;
    }

    const rangeInfo = this.utils.parseRangeInput(messageText);
    if (rangeInfo.isValid && messageText !== String(parseInt(messageText))) {
      this.stateManager.setSelectedRange(
        ctx.from.id,
        "weight",
        rangeInfo.min,
        rangeInfo.max,
      );
      await ctx.reply(
        `Выберите точный вес в кг (${rangeInfo.min}-${rangeInfo.max || "∞"}) или напишите свой:`,
        this.keyboard.getDetailButtonsKeyboard(
          "weight",
          rangeInfo.min,
          rangeInfo.max,
        ),
      );
      return;
    }

    const weight = parseInt(messageText);
    if (this.utils.isValidWeight(weight)) {
      this.stateManager.updateOnboardingData(ctx.from.id, { weight });
      this.stateManager.clearSelectedRange(ctx.from.id);
      this.stateManager.setOnboardingStep(ctx.from.id, "goal");
      await ctx.reply("Какая ваша цель?", this.keyboard.getGoalKeyboard());
    } else {
      await ctx.reply(
        "❌ Пожалуйста, введите корректный вес (число от 20 до 250) или выберите диапазон",
      );
    }
  }

  private async handleGoalStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (this.utils.isValidGoal(messageText)) {
      this.stateManager.updateOnboardingData(ctx.from.id, {
        goal: messageText,
      });
      this.stateManager.setOnboardingStep(ctx.from.id, "activity");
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
          ...this.keyboard.getActivityKeyboard(),
          parse_mode: "HTML",
        },
      );
    } else {
      await ctx.reply(
        "Пожалуйста, выберите одну из целей",
        this.keyboard.getGoalKeyboard(),
      );
    }
  }

  private async handleActivityStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
  ) {
    if (this.utils.isValidActivity(messageText)) {
      this.stateManager.updateOnboardingData(ctx.from.id, {
        activity: messageText,
      });
      this.stateManager.setOnboardingStep(ctx.from.id, "timezone");
      await ctx.reply(
        "🕐 Какой у вас час? (выберите от 0 до 23)\n\n" +
          "Пример: если время 15:43, выберите <b>15</b>",
        {
          ...this.keyboard.getTimezoneKeyboard(),
          parse_mode: "HTML",
        },
      );
    } else {
      await ctx.reply(
        "Пожалуйста, выберите один из предложенных уровней активности",
        this.keyboard.getActivityKeyboard(),
      );
    }
  }

  private async handleTimezoneStep(
    ctx: any,
    messageText: string,
    userState: UserOnboardingState,
    telegramId: number,
  ) {
    const hour = parseInt(messageText);
    if (this.utils.isValidTimezoneHour(hour)) {
      const utcOffset = this.utils.calculateUTCOffset(hour);
      this.stateManager.updateOnboardingData(ctx.from.id, {
        timeZone: utcOffset,
      });
      this.stateManager.setOnboardingStep(ctx.from.id, "complete");

      try {
        const onboardingData = this.stateManager.getOnboardingData(telegramId);

        // Log referral information
        const hasReferralCode = !!onboardingData?.referralCode;
        const referralInfo = hasReferralCode
          ? `с реф кодом: ${onboardingData.referralCode}`
          : "без реф кода";
        this.logger.log(
          `✅ User ${ctx.from.id} (${ctx.from.username || "no username"}) completed onboarding ${referralInfo}`,
        );

        const apiResponse = await this.apiClient.saveUserData(ctx.from.id, {
          ...onboardingData,
          mode: userState.mode,
        });

        const message =
          this.foodAnalysis.formatOnboardingCompletionMessage(apiResponse);
        await ctx.reply(message, { parse_mode: "HTML" });
        await ctx.reply(
          "Нажмите кнопку ниже для начала:",
          this.keyboard.getMainMenuKeyboard(),
        );
      } catch (error) {
        this.logger.error(
          `Failed to save user data during onboarding: ${error}`,
        );
        await ctx.reply(
          "❌ Возникла небольшая техническая неполадка при сохранении вашего профиля. Пожалуйста, попробуйте ещё раз.",
        );
        this.stateManager.setOnboardingStep(ctx.from.id, "timezone");
        await ctx.reply(
          "🕐 Какой у вас час? (выберите от 0 до 23)\n\n" +
            "Пример: если время 15:43, выберите <b>15</b>",
          {
            ...this.keyboard.getTimezoneKeyboard(),
            parse_mode: "HTML",
          },
        );
      }
    } else {
      await ctx.reply("Пожалуйста, введите час (число от 0 до 23)", {
        ...this.keyboard.getTimezoneKeyboard(),
        parse_mode: "HTML",
      });
    }
  }
}
