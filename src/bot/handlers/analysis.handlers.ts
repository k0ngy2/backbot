import { Logger } from "@nestjs/common";
import { URLS } from "../../config/urls.config";

export class AnalysisHandler {
  constructor(
    private apiClient: any,
    private keyboard: any,
    private stateManager: any,
    private databaseState: any,
    private utils: any,
    private foodAnalysis: any,
    private onboarding: any,
    private profile: any,
    private logger: Logger,
  ) {}

  async handlePhotoMessage(ctx: any) {
    try {
      let userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState) {
        const botState = await this.databaseState.getBotState();
        userState = { mode: botState?.mode || "deployment" };
        this.stateManager.setUserState(ctx.from.id, userState);
      }

      const fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;
      const file = await ctx.telegram.getFile(fileId);

      if (!file.file_path) {
        await ctx.reply("Ошибка: не удалось обработать фото");
        return;
      }

      const token = process.env.TELEGRAM_BOT_TOKEN;
      const imageUrl = `${URLS.TELEGRAM.API_FILE_BASE}${token}/${file.file_path}`;
      const caption = ctx.message.caption || "";

      await this.sendFoodAnalysis(ctx, imageUrl, caption, userState.mode);
    } catch (error) {
      this.logger.error("Failed to process photo:", error);
      await ctx.reply(
        "❌ Возникла небольшая техническая неполадка при обработке фото. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  async handleTextMessage(ctx: any) {
    this.logger.log(
      `[HANDLER] handleTextMessage called for user ${ctx.from.id}`,
    );
    try {
      const userState = this.stateManager.getUserState(ctx.from.id);
      const messageText = ctx.message?.text;

      if (!messageText) return;

      // If user is in edit mode
      if (userState?.editMode?.isEditing) {
        await this.profile?.handleEditModeResponse?.(
          ctx,
          messageText,
          userState,
        );
        return;
      }

      // If user is in onboarding mode
      if (userState?.onboarding) {
        await this.onboarding?.handleOnboardingResponse?.(
          ctx,
          messageText,
          userState,
        );
        return;
      }

      // If user is analyzing food (has active instruction message)
      if (userState?.instructionMessageId) {
        await this.sendFoodAnalysis(ctx, null, messageText, userState.mode);
        return;
      }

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

      // Default behavior - user has no active state, show main menu
      await ctx.reply(
        "🏠 Выполнен выход в главное меню",
        this.keyboard.getMainMenuKeyboard(),
      );
    } catch (error) {
      this.logger.error("Error processing text message:", error);
      await ctx.reply(
        "❌ Возникла небольшая техническая неполадка. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  async sendFoodAnalysis(
    ctx: any,
    imageUrl: string | null,
    text: string,
    mode: string,
  ) {
    try {
      if ((!text || text.trim() === "") && !imageUrl) {
        await ctx.reply(
          "❌ Пожалуйста, отправьте непустое описание или фото блюда.",
        );
        return;
      }

      const userState = this.stateManager.getUserState(ctx.from.id);
      const payload = this.utils.buildFoodAnalysisPayload(imageUrl, text, mode);

      this.logger.log(
        `[SEND FOOD ANALYSIS] User ${ctx.from.id} | Text: "${text}"`,
      );

      const analysisMessage = await ctx.reply("⏳ Анализирую блюдо...");

      const response = await this.apiClient.analyzeFood(payload);

      if (response && response.error === true) {
        throw new Error(response.error_message || "API returned an error");
      }

      if (userState?.instructionMessageId) {
        try {
          await ctx.deleteMessage(userState.instructionMessageId);
        } catch (error) {
          this.logger.warn("Failed to delete instruction message:", error);
        }
      }

      try {
        await ctx.deleteMessage(analysisMessage.message_id);
      } catch (error) {
        this.logger.warn("Failed to delete analysis message:", error);
      }

      if (response && response.dish) {
        const message = this.foodAnalysis.formatFoodAnalysis(response);
        await ctx.reply(message, { parse_mode: "HTML" });

        const currentState = this.stateManager.getUserState(ctx.from.id);
        if (currentState) {
          currentState.currentFoodAnalysis = {
            mealName: response.dish || "Unknown",
            calories: response.nutrition?.total?.calories || 0,
            protein: response.nutrition?.total?.protein || 0,
            fat: response.nutrition?.total?.fat || 0,
            carbs: response.nutrition?.total?.carbs || 0,
            nutrition: response.nutrition,
          };
          this.stateManager.setUserState(ctx.from.id, currentState);
        }
      }

      await ctx.reply(
        "Что вы хотите сделать с этим блюдом?",
        this.keyboard.getPostAnalysisKeyboard(),
      );

      const stateAfterAnalysis = this.stateManager.getUserState(ctx.from.id);
      if (stateAfterAnalysis) {
        delete stateAfterAnalysis.instructionMessageId;
        if (stateAfterAnalysis.diaryFlow) {
          stateAfterAnalysis.diaryFlow.step = "selectingAction";
        } else {
          stateAfterAnalysis.diaryFlow = { step: "selectingAction" };
        }
        this.stateManager.setUserState(ctx.from.id, stateAfterAnalysis);
      }
    } catch (error) {
      this.logger.error("Failed to analyze food:", error);

      const errorState = this.stateManager.getUserState(ctx.from.id);
      if (errorState?.instructionMessageId) {
        try {
          await ctx.deleteMessage(errorState.instructionMessageId);
        } catch (deleteError) {
          this.logger.warn(
            "Failed to delete instruction message:",
            deleteError,
          );
        }
      }

      await ctx.reply(
        "❌ Возникла небольшая техническая неполадка при анализе блюда. Пожалуйста, попробуйте ещё раз.",
      );

      await ctx.reply(
        "Нажмите на кнопку ниже для повтора:",
        this.keyboard.getMainMenuKeyboard(),
      );

      this.stateManager.deleteUserState(ctx.from.id);
    }
  }

  async handlePostAnalysisAction(ctx: any) {
    try {
      const action = ctx.message.text;
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (
        !userState?.currentFoodAnalysis ||
        userState.diaryFlow?.step !== "selectingAction"
      ) {
        await ctx.reply(
          "❌ Ошибка: выполните анализ блюда сначала.",
          this.keyboard.getMainMenuKeyboard(),
        );
        this.stateManager.deleteUserState(ctx.from.id);
        return;
      }

      if (action === "❌ Не учитывать") {
        await ctx.reply(
          "Хорошо, ничего не сохранено.",
          this.keyboard.getMainMenuKeyboard(),
        );
        this.stateManager.deleteUserState(ctx.from.id);
        return;
      }

      if (action === "📔 Добавить в дневник" || action === "➡️ Продолжить") {
        userState.selectedAction = action;
        if (userState.diaryFlow) userState.diaryFlow.step = "selectingMealType";
        else userState.diaryFlow = { step: "selectingMealType" };
        this.stateManager.setUserState(ctx.from.id, userState);
        await ctx.reply(
          "Выберите тип приема пищи:",
          this.keyboard.getMealTypeKeyboard(),
        );
      }
    } catch (error) {
      this.logger.error("Error handling post-analysis action:", error);
      await ctx.reply(
        "❌ Возникла техническая неполадка. Пожалуйста, попробуйте ещё раз.",
        this.keyboard.getMainMenuKeyboard(),
      );
      this.stateManager.deleteUserState(ctx.from.id);
    }
  }

  async handleMealTypeSelection(ctx: any) {
    try {
      const mealTypeText = ctx.message.text;
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (
        !userState?.currentFoodAnalysis ||
        userState.diaryFlow?.step !== "selectingMealType"
      ) {
        await ctx.reply(
          "❌ Ошибка: выполните анализ блюда сначала.",
          this.keyboard.getMainMenuKeyboard(),
        );
        this.stateManager.deleteUserState(ctx.from.id);
        return;
      }

      let mealType = "";
      if (mealTypeText.includes("🌅")) mealType = "Завтрак";
      else if (mealTypeText.includes("🌞")) mealType = "Обед";
      else if (mealTypeText.includes("🌙")) mealType = "Ужин";
      else if (mealTypeText.includes("🍪")) mealType = "Перекус";

      if (!mealType) {
        await ctx.reply(
          "❌ Неверный тип приема пищи. Пожалуйста, выберите из предложенных.",
        );
        return;
      }

      userState.selectedMealType = mealType as any;
      const telegramIdStr = ctx.from.id.toString();
      const action = userState.selectedAction || "📔 Добавить в дневник";

      if (action === "📔 Добавить в дневник") {
        const diaryData = {
          telegramId: telegramIdStr,
          mealName: userState.currentFoodAnalysis.mealName,
          mealType,
          nutrition: userState.currentFoodAnalysis.nutrition,
        };

        await this.apiClient.addToDiary(diaryData);
        await ctx.reply(
          "✅ Запись добавлена в дневник!",
          this.keyboard.getMainMenuKeyboard(),
        );
      } else if (action === "➡️ Продолжить") {
        const historyData = {
          telegramId: telegramIdStr,
          mealName: userState.currentFoodAnalysis.mealName,
          mealType,
          nutrition: userState.currentFoodAnalysis.nutrition,
        };

        await this.apiClient.continueDiary(historyData);
        await ctx.reply(
          "✅ Запись добавлена в историю.",
          this.keyboard.getMainMenuKeyboard(),
        );
      }

      this.stateManager.deleteUserState(ctx.from.id);
    } catch (error) {
      this.logger.error("Error handling meal type selection:", error);
      await ctx.reply(
        "❌ Ошибка при обработке. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }
}
