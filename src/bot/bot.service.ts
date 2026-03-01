import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { Telegraf, Markup } from "telegraf";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { DatabaseService } from "../database/database.service";
import { BotKeyboardService } from "./services/bot-keyboard.service";
import { BotApiClientService } from "./services/bot-api-client.service";
import { BotStateManagerService } from "./services/bot-state-manager.service";
import { BotOnboardingService } from "./services/bot-onboarding.service";
import { BotProfileService } from "./services/bot-profile.service";
import { BotDatabaseStateService } from "./services/bot-database-state.service";
import { BotUtilsService } from "./services/bot-utils.service";
import { FoodAnalysisService } from "./services/food-analysis.service";
import { URLS } from "../config/urls.config";
import { AnalysisHandler } from "./handlers/analysis.handlers";
import { DiaryHandler } from "./handlers/diary.handlers";
import { HistoryHandler } from "./handlers/history.handlers";
import { ReferralHandler } from "./handlers/referral.handlers";

/**
 * BotService - Main Coordinator
 * Handles Telegram bot initialization, message routing, and orchestration of sub-services
 */
@Injectable()
export class BotService implements OnModuleInit {
  private readonly logger = new Logger(BotService.name);
  private telegraf: Telegraf;
  private isRunning = false;
  private analysisHandler: AnalysisHandler;
  private diaryHandler: DiaryHandler;
  private historyHandler: HistoryHandler;
  private referralHandler: ReferralHandler;

  constructor(
    private readonly db: DatabaseService,
    private readonly keyboard: BotKeyboardService,
    private readonly apiClient: BotApiClientService,
    private readonly stateManager: BotStateManagerService,
    private readonly onboarding: BotOnboardingService,
    private readonly profile: BotProfileService,
    private readonly databaseState: BotDatabaseStateService,
    private readonly utils: BotUtilsService,
    private readonly foodAnalysis: FoodAnalysisService,
  ) {}

  // Instantiate lightweight handler helpers using existing injected services
  private initHandlers() {
    this.analysisHandler = new AnalysisHandler(
      this.apiClient,
      this.keyboard,
      this.stateManager,
      this.databaseState,
      this.utils,
      this.foodAnalysis,
      this.onboarding,
      this.profile,
      this.logger,
    );

    this.diaryHandler = new DiaryHandler(
      this.apiClient,
      this.keyboard,
      this.foodAnalysis,
      this.stateManager,
      this.logger,
    );

    this.historyHandler = new HistoryHandler(
      this.apiClient,
      this.keyboard,
      this.foodAnalysis,
      this.stateManager,
      this.logger,
    );

    this.referralHandler = new ReferralHandler(
      this.apiClient,
      this.keyboard,
      this.logger,
    );
  }

  async onModuleInit() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      this.logger.error(
        "TELEGRAM_BOT_TOKEN not found in environment variables",
      );
      return;
    }

    this.telegraf = new Telegraf(token);

    this.initHandlers();

    // Set bot commands menu
    await this.telegraf.telegram.setMyCommands([
      { command: "start", description: "Начать работу с ботом" },
      { command: "referrals", description: "Реферальная программа" },
      { command: "support", description: "Служба поддержки" },
    ]);

    this.setupHandlers();
    await this.initBotState();
  }

  /**
   * Setup all message handlers
   */
  private setupHandlers() {
    // Start command
    this.telegraf.start(this.handleStart.bind(this));

    // Calories button/command
    this.telegraf.hears(
      ["🥗 Посчитать калории", "/calories"],
      this.handleCaloriesCommand.bind(this),
    );

    // Profile button/command
    this.telegraf.hears(
      ["⚙️ Профиль", "/profile"],
      this.handleProfileCommand.bind(this),
    );

    // Support button/command
    this.telegraf.hears(
      ["📞 Поддержка", "/support"],
      this.handleSupportCommand.bind(this),
    );

    // Edit profile callback
    this.telegraf.action(
      "edit_profile",
      this.handleEditProfileAction.bind(this),
    );

    // Edit mode field selection
    this.telegraf.hears(
      [
        "👤 Возраст",
        "🧬 Пол",
        "📏 Рост",
        "⚖️ Вес",
        "🎯 Цель",
        "💪 Активность",
        "🕐 Часовой пояс",
      ],
      this.handleEditFieldSelection.bind(this),
    );

    // Post-analysis actions
    this.telegraf.hears(
      ["❌ Не учитывать", "📔 Добавить в дневник", "➡️ Продолжить"],
      this.handlePostAnalysisAction.bind(this),
    );

    // Meal type selection during diary flow
    this.telegraf.hears(
      ["🌅 Завтрак", "🌞 Обед", "🌙 Ужин", "🍪 Перекус"],
      this.handleMealTypeSelection.bind(this),
    );

    // Diary command
    this.telegraf.hears(
      ["📔 Дневник", "/diary"],
      this.handleDiaryCommand.bind(this),
    );

    // History command
    this.telegraf.hears(
      ["📊 История", "/history"],
      this.handleHistoryCommand.bind(this),
    );

    // View chart command
    this.telegraf.hears(
      ["📈 Посмотреть график", "/chart"],
      this.handleViewChartCommand.bind(this),
    );

    // Callback buttons for chart period selection (from inline keyboard)
    // specific intercepts for year/month to allow selecting available years/months
    this.telegraf.action(
      /\/chart\s+year/i,
      this.handleViewChartCommand.bind(this),
    );
    this.telegraf.action(
      /\/chart\s+month/i,
      this.handleViewChartCommand.bind(this),
    );
    this.telegraf.action(
      /\/chart\s+(week|month|year|day)/i,
      this.handleViewChartCommand.bind(this),
    );

    // Referral program command
    this.telegraf.command(
      "referrals",
      this.handleReferralProgramCommand.bind(this),
    );

    // Callback buttons for referral program
    this.telegraf.action(
      /copy_ref_link\|(.+)/,
      this.handleCopyRefLink.bind(this),
    );
    this.telegraf.action(
      /copy_ref_code\|(.+)/,
      this.handleCopyRefCode.bind(this),
    );

    // Diary expansion callbacks
    this.telegraf.action(
      "expand_breakfast",
      this.handleExpandMealType.bind(this, "Завтрак"),
    );
    this.telegraf.action(
      "expand_lunch",
      this.handleExpandMealType.bind(this, "Обед"),
    );
    this.telegraf.action(
      "expand_dinner",
      this.handleExpandMealType.bind(this, "Ужин"),
    );
    this.telegraf.action(
      "expand_snack",
      this.handleExpandMealType.bind(this, "Перекус"),
    );

    // Diary deletion callbacks
    this.telegraf.action(
      /delete_diary_(.+)/,
      this.handleDeleteDishFromDiary.bind(this),
    );

    // Diary select dish to delete
    this.telegraf.action(
      /select_dish_to_delete_(.+)/,
      this.handleSelectDishToDelete.bind(this),
    );

    // Diary show meal details
    this.telegraf.action(
      /show_meal_details_(.+)/,
      this.handleShowMealDetails.bind(this),
    );

    // Diary navigation callbacks
    this.telegraf.action("show_diary", this.handleDiaryCommand.bind(this));
    this.telegraf.action(
      "back_to_diary_summary",
      this.handleBackToDiarySummary.bind(this),
    );

    // Remove entry callbacks (more specific regex first!)

    this.telegraf.action(
      /remove_diary_(.+)/,
      this.handleRemoveDiaryEntry.bind(this),
    );
    this.telegraf.action(/remove_(.+)/, this.handleRemoveEntry.bind(this));

    // Chart-specific year/month selections (from chart flow keyboards) - must be BEFORE generic year/month!
    this.telegraf.action(
      /chart_year_(\d+)/,
      this.handleYearSelection.bind(this),
    );
    this.telegraf.action(
      /chart_month_(\d+)/,
      this.handleMonthSelection.bind(this),
    );
    this.telegraf.action("chart_view_years", this.handleViewYears.bind(this));

    // History year/month/day selection callbacks
    this.telegraf.action(/year_(.+)/, this.handleYearSelection.bind(this));
    this.telegraf.action(/month_(.+)/, this.handleMonthSelection.bind(this));
    this.telegraf.action(/day_(.+)/, this.handleDaySelection.bind(this));

    // History navigation buttons
    this.telegraf.action("back_to_year", this.handleBackToYear.bind(this));
    this.telegraf.action("back_to_month", this.handleBackToMonth.bind(this));
    this.telegraf.action("view_months", this.handleViewMonths.bind(this));
    this.telegraf.action("view_years", this.handleViewYears.bind(this));

    // Photo handler
    this.telegraf.on("photo", this.handlePhotoMessage.bind(this));

    // Text handler
    this.telegraf.on("text", this.handleTextMessage.bind(this));
  }

  /**
   * Handle /start command
   */
  private async handleStart(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const existingUser = await this.apiClient.getOrCreateUser(telegramId);

      // Extract referral code from start parameter if present
      let referralCode: string | undefined;
      if (ctx.startPayload) {
        referralCode = ctx.startPayload;
      }

      if (!existingUser) {
        await this.onboarding.startOnboarding(ctx, telegramId, referralCode);
      } else {
        const botState = await this.databaseState.getBotState();
        this.stateManager.setUserState(ctx.from.id, {
          mode: botState?.mode || "deployment",
        });
        await ctx.replyWithHTML(
          "👋 Добро пожаловать в EatBot!\n\n" +
            "Здесь вы можете подсчитать калории блюд по фото или описанию.",
          this.keyboard.getMainMenuKeyboard(),
        );
      }
    } catch (error) {
      this.logger.error("Error in /start handler:", error);
      await ctx.reply(
        "❌ Возникла небольшая техническая неполадка при инициализации бота. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle calories button
   */
  private async handleCaloriesCommand(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const userExists = await this.apiClient.checkUserExists(telegramId);

      if (!userExists) {
        await ctx.reply(
          "❌ Вы не зарегистрированы. Пожалуйста, нажмите /start для регистрации.",
          this.keyboard.getRestartKeyboard(),
        );
        return;
      }

      const botState = await this.databaseState.getBotState();
      const instructionMessage = await ctx.reply(
        "Отлично! Теперь отправьте фото блюда 📸\n\n" +
          "Вы можете отправить:\n" +
          "• Просто фото\n" +
          "• Фото с подписью\n" +
          "• Или просто текст\n\n" +
          "💡 **Что написать в описании?**\n" +
          "Укажите название блюда, примерный вес, способ приготовления или скрытые ингредиенты " +
          "(например: «салат с маслом», «жареное на сале», «кофе с сахаром») — " +
          "так расчет будет точнее!",
        { parse_mode: "HTML" },
      );

      // First ensure user state exists with proper mode
      const userState = this.stateManager.getUserState(ctx.from.id) || {
        mode: botState?.mode || "deployment",
      };
      this.stateManager.setUserState(ctx.from.id, userState);

      // Then set instruction message ID
      this.stateManager.setInstructionMessageId(
        ctx.from.id,
        instructionMessage.message_id,
      );

      this.logger.log(
        `[CALORIES COMMAND] User ${ctx.from.id} activated food analysis mode | Instruction Message ID: ${instructionMessage.message_id}`,
      );

      this.logger.debug(
        `Food analysis mode activated for user ${ctx.from.id} with instruction message ${instructionMessage.message_id}`,
      );

      // Verify state was saved correctly
      const savedState = this.stateManager.getUserState(ctx.from.id);
      this.logger.log(
        `[VERIFICATION] After setup - User ${ctx.from.id} state: ${JSON.stringify(savedState)}`,
      );
    } catch (error) {
      this.logger.error("Error in calories handler:", error);
      await ctx.reply(
        "❌ Возникла техническая неполадка. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle profile button
   */
  private async handleProfileCommand(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const userExists = await this.apiClient.checkUserExists(telegramId);

      if (!userExists) {
        await ctx.reply(
          "❌ Вы не зарегистрированы. Пожалуйста, нажмите /start для регистрации.",
          this.keyboard.getRestartKeyboard(),
        );
        return;
      }

      // Ensure user has state
      if (!this.stateManager.getUserState(ctx.from.id)) {
        const botState = await this.databaseState.getBotState();
        this.stateManager.setUserState(ctx.from.id, {
          mode: botState?.mode || "deployment",
        });
      }

      await this.profile.showUserProfile(ctx, telegramId);
    } catch (error) {
      this.logger.error("Error in profile handler:", error);
      await ctx.reply(
        "❌ Возникла техническая неполадка при загрузке профиля. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle support command
   */
  private async handleSupportCommand(ctx: any) {
    try {
      await ctx.replyWithHTML(
        "📞 <b>Служба поддержки</b>\n\n" +
          "Если у вас есть вопросы или вам нужна помощь, пожалуйста свяжитесь с нашей командой поддержки.\n" +
          "Помощь и поддержка - @CallorixSupport",
        this.keyboard.getSupportKeyboard(),
      );
    } catch (error) {
      this.logger.error("Error in support handler:", error);
      await ctx.reply(
        "❌ Возникла техническая неполадка. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle edit profile action
   */
  private async handleEditProfileAction(ctx: any) {
    try {
      await this.profile.enterEditMode(ctx);
    } catch (error) {
      this.logger.error("Error in edit profile handler:", error);
      await ctx.answerCbQuery();
      await ctx.reply(
        "❌ Возникла техническая неполадка. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle edit mode field selection
   */
  private async handleEditFieldSelection(ctx: any) {
    const userState = this.stateManager.getUserState(ctx.from.id);

    if (!userState?.editMode?.isEditing) {
      // Check if user exists before showing main menu
      const telegramId = ctx.from.id.toString();
      const userExists = await this.apiClient.checkUserExists(telegramId);

      if (!userExists) {
        await ctx.reply(
          "❌ Вы не зарегистрированы. Пожалуйста, нажмите /start для регистрации.",
          this.keyboard.getRestartKeyboard(),
        );
        return;
      }

      // User clicked edit button outside edit mode - show main menu
      await ctx.reply(
        "🏠 Выполнен выход в главное меню",
        this.keyboard.getMainMenuKeyboard(),
      );
      return;
    }

    try {
      // If it's a back button, handle it in edit mode response
      if (ctx.message.text === "⬅️ Назад") {
        await this.profile.handleEditModeResponse(
          ctx,
          ctx.message.text,
          userState,
        );
      } else {
        await this.profile.handleFieldSelection(ctx, ctx.message.text);
      }
    } catch (error) {
      this.logger.error("Error handling field selection:", error);
      await ctx.reply(
        "❌ Возникла техническая неполадка. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  /**
   * Handle photo message
   */
  private async handlePhotoMessage(ctx: any) {
    return this.analysisHandler.handlePhotoMessage(ctx);
  }

  /**
   * Handle text message
   */
  private async handleTextMessage(ctx: any) {
    return this.analysisHandler.handleTextMessage(ctx);
  }

  /**
   * Send food analysis request and handle response
   */
  private async sendFoodAnalysis(
    ctx: any,
    imageUrl: string | null,
    text: string,
    mode: string,
  ) {
    return this.analysisHandler.sendFoodAnalysis(ctx, imageUrl, text, mode);
  }

  /**
   * Handle post-analysis action (ignore, add to diary, or continue to history)
   */
  private async handlePostAnalysisAction(ctx: any) {
    return this.analysisHandler.handlePostAnalysisAction(ctx);
  }

  /**
   * Handle meal type selection in diary flow
   */
  private async handleMealTypeSelection(ctx: any) {
    return this.analysisHandler.handleMealTypeSelection(ctx);
  }

  /**
   * Handle diary command
   */
  private async handleDiaryCommand(ctx: any) {
    return this.diaryHandler.handleDiaryCommand(ctx);
  }

  /**
   * Handle expanding meal type in diary
   */
  private async handleExpandMealType(mealType: string, ctx: any) {
    return this.diaryHandler.handleExpandMealType(mealType, ctx);
  }

  /**
   * Handle deleting a dish from diary
   */
  private async handleDeleteDishFromDiary(ctx: any) {
    return this.diaryHandler.handleDeleteDishFromDiary(ctx);
  }

  /**
   * Handle back to diary summary from meal details
   */
  private async handleBackToDiarySummary(ctx: any) {
    return this.diaryHandler.handleBackToDiarySummary(ctx);
  }

  /**
   * Handle selecting a dish to delete from meal details
   */
  private async handleSelectDishToDelete(ctx: any) {
    return this.diaryHandler.handleSelectDishToDelete(ctx);
  }

  /**
   * Handle showing meal details again (back from select dish)
   */
  private async handleShowMealDetails(ctx: any) {
    return this.diaryHandler.handleShowMealDetails(ctx);
  }
  /**
   * Handle history command
   */
  private async handleHistoryCommand(ctx: any) {
    return this.historyHandler.handleHistoryCommand(ctx);
  }

  /**
   * Handle year selection in history
   */
  private async handleYearSelection(ctx: any) {
    return this.historyHandler.handleYearSelection(ctx);
  }

  /**
   * Handle month selection in history
   */
  private async handleMonthSelection(ctx: any) {
    return this.historyHandler.handleMonthSelection(ctx);
  }

  /**
   * Handle day selection in history
   */
  private async handleDaySelection(ctx: any) {
    return this.historyHandler.handleDaySelection(ctx);
  }

  /**
   * Handle view chart command - render chart from diary entries
   */
  private async handleViewChartCommand(ctx: any) {
    return this.historyHandler.handleViewChartCommand(ctx);
  }

  /**
   * Handle back to month button
   */
  private async handleBackToMonth(ctx: any) {
    return this.historyHandler.handleBackToMonth(ctx);
  }

  /**
   * Handle back to year button
   */
  private async handleBackToYear(ctx: any) {
    return this.historyHandler.handleBackToYear(ctx);
  }

  /**
   * Handle "view months" button (from day selection)
   */
  private async handleViewMonths(ctx: any) {
    return this.historyHandler.handleViewMonths(ctx);
  }

  /**
   * Handle "view years" button (from month selection)
   */
  private async handleViewYears(ctx: any) {
    return this.historyHandler.handleViewYears(ctx);
  }
  private async handleRemoveEntry(ctx: any) {
    return this.historyHandler.handleRemoveEntry(ctx);
  }

  /**
   * Remove entry from diary specifically
   */
  private async handleRemoveDiaryEntry(ctx: any) {
    return this.diaryHandler.handleRemoveDiaryEntry(ctx);
  }

  /**
   * Initialize bot state
   */
  async initBotState() {
    try {
      const bot = await this.databaseState.initBotState();
      if (bot?.isEnabled) {
        await this.startBot();
      }
    } catch (error) {
      this.logger.error("Failed to initialize bot state:", error);
    }
  }

  /**
   * Start telegram bot
   */
  async startBot() {
    if (this.isRunning) {
      return;
    }

    try {
      this.telegraf.launch();
      this.isRunning = true;
      this.logger.log("Telegram bot started");
    } catch (error) {
      this.logger.error("Failed to start bot:", error);
      this.isRunning = false;
    }
  }

  /**
   * Stop telegram bot
   */
  async stopBot() {
    if (!this.isRunning) {
      return;
    }

    try {
      await this.telegraf.stop();
      this.isRunning = false;
      this.logger.log("Telegram bot stopped");
    } catch (error) {
      this.logger.error("Failed to stop bot:", error);
    }
  }

  /**
   * Get current bot state
   */
  async getBotState() {
    return await this.databaseState.getBotState();
  }

  /**
   * Toggle bot state
   */
  async toggleBotState(isEnabled: boolean) {
    const state = await this.databaseState.toggleBotState(isEnabled);

    if (isEnabled) {
      await this.startBot();
    } else {
      await this.stopBot();
    }

    return state;
  }

  /**
   * Change bot mode
   */
  async changeBotMode(mode: string) {
    return await this.databaseState.changeBotMode(mode);
  }

  /**
   * Handle referral program button
   */
  private async handleReferralProgramCommand(ctx: any) {
    return this.referralHandler.handleReferralProgramCommand(ctx);
  }

  /**
   * Handle get my referrals button
   */
  /**
   * Handle copy referral link button
   */
  private async handleCopyRefLink(ctx: any) {
    return this.referralHandler.handleCopyRefLink(ctx);
  }

  /**
   * Handle copy referral code button
   */
  private async handleCopyRefCode(ctx: any) {
    return this.referralHandler.handleCopyRefCode(ctx);
  }

  /**
   * Handle back to main menu button
   */
}
