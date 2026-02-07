import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { Telegraf, Markup } from "telegraf";
import axios from "axios";
import { URLS } from "../config/urls.config";

@Injectable()
export class BotService implements OnModuleInit {
  private readonly logger = new Logger(BotService.name);
  private telegraf: Telegraf;
  private isRunning = false;
  private userStates: Map<
    number,
    { mode: string; instructionMessageId?: number }
  > = new Map();

  constructor(private readonly db: DatabaseService) {}

  async onModuleInit() {
    // Initialize telegram bot
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      this.logger.error(
        "TELEGRAM_BOT_TOKEN not found in environment variables",
      );
      return;
    }

    this.telegraf = new Telegraf(token);

    // Setup bot commands with main menu button
    this.telegraf.start((ctx) => {
      ctx.replyWithHTML(
        "👋 Добро пожаловать в EatBot!\n\n" +
          "Здесь вы можете подсчитать калории блюд по фото или описанию.",
        Markup.keyboard([["🥗 Посчитать калории"]]).resize(),
      );
    });

    this.telegraf.help((ctx) => {
      ctx.reply("Bot is running");
    });

    // Handle calories button or /calories command
    this.telegraf.hears(["🥗 Посчитать калории", "/calories"], async (ctx) => {
      const state = await this.getBotState();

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

      this.userStates.set(ctx.from.id, {
        mode: state?.mode || "deployment",
        instructionMessageId: instructionMessage.message_id,
      });
    });

    // Handle photo
    this.telegraf.on("photo", async (ctx) => {
      try {
        const userState = this.userStates.get(ctx.from.id);
        if (!userState) {
          ctx.reply(
            "Пожалуйста, сначала нажмите на кнопку '🥗 Посчитать калории'",
          );
          return;
        }

        // Get file info from photo
        const fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;
        const file = await ctx.telegram.getFile(fileId);

        if (!file.file_path) {
          ctx.reply("Ошибка: не удалось обработать фото");
          return;
        }

        const imageUrl = `${URLS.TELEGRAM.API_FILE_BASE}${token}/${file.file_path}`;
        const caption = ctx.message.caption || "";

        // Send to analysis server
        await this.sendFoodAnalysisRequest(
          ctx,
          imageUrl,
          caption,
          userState.mode,
        );
      } catch (error) {
        this.logger.error("Failed to process photo:", error);
        ctx.reply("Ошибка при обработке фото");
      }
    });

    // Handle text message (in calories mode)
    this.telegraf.on("text", async (ctx) => {
      const userState = this.userStates.get(ctx.from.id);

      // If user is in calories mode and sends text
      if (userState && ctx.message.text !== "🥗 Посчитать калории") {
        try {
          const text = ctx.message.text;

          // Send to analysis server with text only
          await this.sendFoodAnalysisRequest(ctx, null, text, userState.mode);
        } catch (error) {
          this.logger.error("Failed to process text:", error);
          ctx.reply("Ошибка при обработке текста");
        }
        return;
      }

      // Default echo behavior for other text
      if (!userState) {
        ctx.reply(`Вы написали: ${ctx.message.text}`);
      }
    });

    // Check initial state from database
    await this.initBotState();
  }

  /**
   * Send food analysis request to backend server
   */
  private async sendFoodAnalysisRequest(
    ctx: any,
    imageUrl: string | null,
    text: string,
    mode: string,
  ) {
    try {
      const userState = this.userStates.get(ctx.from.id);

      const payload: any = {
        mode,
      };

      if (imageUrl) {
        payload.imageUrl = imageUrl;
      }

      if (text) {
        payload.text = text;
      }

      // Send analysis message and save its ID
      const analysisMessage = await ctx.reply("⏳ Анализирую блюдо...");
      const analysisMessageId = analysisMessage.message_id;

      // Log request details for debugging
      this.logger.log(
        `Sending request to: ${URLS.FOOD_ANALYSIS.ANALYZE_FULL_URL}`,
      );
      this.logger.log(`Payload: ${JSON.stringify(payload)}`);

      const response = await axios.post(
        URLS.FOOD_ANALYSIS.ANALYZE_FULL_URL,
        payload,
        {
          timeout: 60000,
        },
      );

      this.logger.log(`Analysis response received:`, response.data);

      // Delete the instruction message if it exists
      if (userState?.instructionMessageId) {
        try {
          await ctx.deleteMessage(userState.instructionMessageId);
        } catch (error) {
          this.logger.warn("Failed to delete instruction message:", error);
        }
      }

      // Delete the analysis message
      try {
        await ctx.deleteMessage(analysisMessageId);
      } catch (error) {
        this.logger.warn("Failed to delete analysis message:", error);
      }

      if (response.data) {
        const data = response.data;
        console.log("Received analysis response:", data);

        // Format the response message
        const message = this.formatFoodAnalysis(data);
        await ctx.reply(message, { parse_mode: "HTML" });
      }

      // Show menu button again
      await ctx.reply(
        "Хотите проанализировать ещё одно блюдо?",
        Markup.keyboard([["🥗 Посчитать калории"]]).resize(),
      );

      // Clear user state after processing
      this.userStates.delete(ctx.from.id);
    } catch (error) {
      // Enhanced error logging for debugging
      if (axios.isAxiosError(error)) {
        this.logger.error("Axios Error Details:");
        this.logger.error(`- Status: ${error.response?.status}`);
        this.logger.error(`- URL: ${error.config?.url}`);
        this.logger.error(`- Data: ${JSON.stringify(error.response?.data)}`);
        this.logger.error(`- Message: ${error.message}`);
      } else {
        this.logger.error("Failed to send analysis request:", error);
      }

      const userState = this.userStates.get(ctx.from.id);

      // Delete messages on error too
      if (userState?.instructionMessageId) {
        try {
          await ctx.deleteMessage(userState.instructionMessageId);
        } catch (deleteError) {
          this.logger.warn(
            "Failed to delete instruction message:",
            deleteError,
          );
        }
      }

      await ctx.reply(
        "Ошибка при отправке на сервер анализа. Попробуйте позже.",
      );

      // Show menu button again
      await ctx.reply(
        "Нажмите на кнопку ниже для повтора:",
        Markup.keyboard([["🥗 Посчитать калории"]]).resize(),
      );

      this.userStates.delete(ctx.from.id);
    }
  }

  /**
   * Format food analysis response into readable message
   */
  private formatFoodAnalysis(data: any): string {
    try {
      const {
        dish,
        estimated_weight_g,
        nutrition: { per_100g, total },
      } = data;

      const weight = Math.round(estimated_weight_g);

      // Round nutrition values for better readability
      const totalCalories = Math.round(total.calories);
      const totalProtein = total.protein.toFixed(1);
      const totalFat = total.fat.toFixed(1);
      const totalCarbs = total.carbs.toFixed(1);

      const per100Calories = per_100g.calories.toFixed(2);
      const per100Protein = per_100g.protein.toFixed(2);
      const per100Fat = per_100g.fat.toFixed(2);
      const per100Carbs = per_100g.carbs.toFixed(2);

      return (
        `🍽 <b>${dish}</b> (~${weight}г)\n\n` +
        `На всю порцию:\n` +
        `🔥 Калории: ${totalCalories} ккал\n` +
        `🥩 Белки: ${totalProtein} г\n` +
        `🥑 Жиры: ${totalFat} г\n` +
        `🥖 Углеводы: ${totalCarbs} г\n\n` +
        `На 100г:\n` +
        `🔥 ${per100Calories} ккал | Б: ${per100Protein} | Ж: ${per100Fat} | У: ${per100Carbs}`
      );
    } catch (error) {
      this.logger.error("Failed to format food analysis:", error);
      return "Ошибка при форматировании результатов анализа";
    }
  }

  /**
   * Initialize bot state from database
   */
  async initBotState() {
    try {
      let bot = await this.db.bot.findFirst();

      if (!bot) {
        bot = await this.db.bot.create({
          data: {
            isEnabled: true,
          },
        });
      }

      if (bot.isEnabled) {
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
   * Get current bot state from database
   */
  async getBotState() {
    try {
      const bot = await this.db.bot.findFirst();
      return {
        isEnabled: bot?.isEnabled || false,
        mode: bot?.mode || "deployment",
      };
    } catch (error) {
      this.logger.error("Failed to get bot state:", error);
      return null;
    }
  }

  /**
   * Toggle bot state (enable/disable)
   */
  async toggleBotState(isEnabled: boolean) {
    try {
      const bot = await this.db.bot.findFirst();

      if (!bot) {
        await this.db.bot.create({
          data: {
            isEnabled,
          },
        });
      } else {
        await this.db.bot.update({
          where: { id: bot.id },
          data: { isEnabled },
        });
      }

      if (isEnabled) {
        await this.startBot();
      } else {
        await this.stopBot();
      }

      return await this.getBotState();
    } catch (error) {
      this.logger.error("Failed to toggle bot state:", error);
      throw error;
    }
  }

  /**
   * Change bot mode (deployment/test)
   */
  async changeBotMode(mode: string) {
    try {
      if (!mode || !["deployment", "test"].includes(mode)) {
        throw new Error('Mode must be either "deployment" or "test"');
      }

      const bot = await this.db.bot.findFirst();

      if (!bot) {
        await this.db.bot.create({
          data: {
            mode,
          },
        });
      } else {
        await this.db.bot.update({
          where: { id: bot.id },
          data: { mode },
        });
      }

      return await this.getBotState();
    } catch (error) {
      this.logger.error("Failed to change bot mode:", error);
      throw error;
    }
  }
}
