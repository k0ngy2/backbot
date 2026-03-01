import { Logger } from "@nestjs/common";

export class DiaryHandler {
  constructor(
    private apiClient: any,
    private keyboard: any,
    private foodAnalysis: any,
    private stateManager: any,
    private logger: Logger,
  ) {}

  async handleDiaryCommand(ctx: any) {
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

      const diaryEntries = await this.apiClient.getDiary(telegramId);

      if (!diaryEntries || diaryEntries.length === 0) {
        await ctx.reply(
          "📔 Ваш дневник пуст.",
          this.keyboard.getMainMenuKeyboard(),
          { parse_mode: "HTML" },
        );
        return;
      }

      const profile = await this.apiClient.getUserProfile(telegramId);

      const summaryMessage = this.foodAnalysis.formatDiarySummary(
        diaryEntries,
        profile,
      );
      const availableMealTypes =
        this.foodAnalysis.getAvailableMealTypes(diaryEntries);
      const keyboard =
        this.keyboard.getDiaryOverviewKeyboard(availableMealTypes);

      await ctx.reply(summaryMessage, {
        parse_mode: "HTML",
        reply_markup: keyboard.reply_markup,
      });
    } catch (error) {
      this.logger.error("Error handling diary command:", error);
      await ctx.reply(
        "❌ Ошибка при загрузке дневника. Пожалуйста, попробуйте ещё раз.",
        {
          parse_mode: "HTML",
          reply_markup: this.keyboard.getMainMenuKeyboard().reply_markup,
        },
      );
    }
  }

  async handleExpandMealType(mealType: string, ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();

      const diaryEntries = await this.apiClient.getDiary(telegramId);

      if (!diaryEntries || diaryEntries.length === 0) {
        await ctx.answerCbQuery("📔 Дневник пуст");
        return;
      }

      const mealEntries = diaryEntries.filter(
        (entry) => entry.mealType === mealType,
      );

      if (mealEntries.length === 0) {
        await ctx.answerCbQuery(`Нет записей для приема "${mealType}"`);
        return;
      }

      const detailsMessage = this.foodAnalysis.formatMealDetails(
        mealType,
        mealEntries,
      );
      const keyboard = this.keyboard.getMealDetailsDeleteKeyboard(
        mealEntries,
        mealType,
      );

      await ctx.editMessageText(detailsMessage, {
        parse_mode: "HTML",
        reply_markup: keyboard.reply_markup,
      });
    } catch (error) {
      this.logger.error("Error expanding meal type:", error);
      await ctx.answerCbQuery("❌ Ошибка при загрузке деталей приема пищи");
    }
  }

  async handleDeleteDishFromDiary(ctx: any) {
    try {
      const match = ctx.match[0].match(/delete_diary_(.+?)_(.+)/);
      if (!match) return;

      const entryId = parseInt(match[1]);
      const mealType = match[2];
      const telegramId = ctx.from.id.toString();

      await this.apiClient.resetDiary(telegramId, entryId);
      await ctx.answerCbQuery("✅ Блюдо удалено из дневника");

      const diaryEntries = await this.apiClient.getDiary(telegramId);
      const mealEntries = diaryEntries.filter(
        (entry) => entry.mealType === mealType,
      );

      if (mealEntries.length > 0) {
        const detailsMessage = this.foodAnalysis.formatMealDetails(
          mealType,
          mealEntries,
        );
        const keyboard = this.keyboard.getMealDetailsDeleteKeyboard(
          mealEntries,
          mealType,
        );
        await ctx.editMessageText(detailsMessage, {
          parse_mode: "HTML",
          reply_markup: keyboard.reply_markup,
        });
      } else if (diaryEntries.length === 0) {
        try {
          await ctx.deleteMessage();
        } catch (err) {
          this.logger.debug("Could not delete message when showing empty diary", err);
        }
        await ctx.reply("📔 Ваш дневник пуст.", this.keyboard.getMainMenuKeyboard());
      } else {
        const profile = await this.apiClient.getUserProfile(telegramId);
        const summaryMessage = this.foodAnalysis.formatDiarySummary(
          diaryEntries,
          profile,
        );
        const availableMealTypes =
          this.foodAnalysis.getAvailableMealTypes(diaryEntries);
        const keyboard =
          this.keyboard.getDiaryOverviewKeyboard(availableMealTypes);

        await ctx.editMessageText(summaryMessage, {
          parse_mode: "HTML",
          reply_markup: keyboard.reply_markup,
        });
      }
    } catch (error) {
      this.logger.error("Error deleting dish from diary:", error);
      await ctx.answerCbQuery("❌ Ошибка при удалении блюда");
    }
  }

  async handleBackToDiarySummary(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();

      const diaryEntries = await this.apiClient.getDiary(telegramId);

      if (!diaryEntries || diaryEntries.length === 0) {
        try {
          await ctx.deleteMessage();
        } catch (err) {
          this.logger.debug("Could not delete message when returning to empty diary", err);
        }
        await ctx.reply("📔 Ваш дневник пуст.", this.keyboard.getMainMenuKeyboard());
        return;
      }

      const profile = await this.apiClient.getUserProfile(telegramId);
      const summaryMessage = this.foodAnalysis.formatDiarySummary(
        diaryEntries,
        profile,
      );
      const availableMealTypes =
        this.foodAnalysis.getAvailableMealTypes(diaryEntries);
      const keyboard =
        this.keyboard.getDiaryOverviewKeyboard(availableMealTypes);

      await ctx.editMessageText(summaryMessage, {
        parse_mode: "HTML",
        reply_markup: keyboard.reply_markup,
      });
    } catch (error) {
      this.logger.error("Error returning to diary summary:", error);
      await ctx.answerCbQuery("❌ Ошибка при возврате в дневник");
    }
  }

  async handleSelectDishToDelete(ctx: any) {
    try {
      const match = ctx.match[0].match(/select_dish_to_delete_(.+)/);
      if (!match) return;

      const mealType = match[1];
      const telegramId = ctx.from.id.toString();

      const diaryEntries = await this.apiClient.getDiary(telegramId);
      const mealEntries = diaryEntries.filter(
        (entry) => entry.mealType === mealType,
      );

      if (mealEntries.length === 0) {
        await ctx.answerCbQuery(`Нет записей для приема "${mealType}"`);
        return;
      }

      const detailsMessage = this.foodAnalysis.formatMealDetails(
        mealType,
        mealEntries,
      );
      const keyboard = this.keyboard.getMealDetailsSelectDishKeyboard(
        mealEntries,
        mealType,
      );

      await ctx.editMessageText(detailsMessage, {
        parse_mode: "HTML",
        reply_markup: keyboard.reply_markup,
      });
    } catch (error) {
      this.logger.error("Error selecting dish to delete:", error);
      await ctx.answerCbQuery("❌ Ошибка при выборе блюда");
    }
  }

  async handleShowMealDetails(ctx: any) {
    try {
      const match = ctx.match[0].match(/show_meal_details_(.+)/);
      if (!match) return;

      const mealType = match[1];
      const telegramId = ctx.from.id.toString();

      const diaryEntries = await this.apiClient.getDiary(telegramId);
      const mealEntries = diaryEntries.filter(
        (entry) => entry.mealType === mealType,
      );

      if (mealEntries.length === 0) {
        await ctx.answerCbQuery(`Нет записей для приема "${mealType}"`);
        return;
      }

      const detailsMessage = this.foodAnalysis.formatMealDetails(
        mealType,
        mealEntries,
      );
      const keyboard = this.keyboard.getMealDetailsDeleteKeyboard(
        mealEntries,
        mealType,
      );

      await ctx.editMessageText(detailsMessage, {
        parse_mode: "HTML",
        reply_markup: keyboard.reply_markup,
      });
    } catch (error) {
      this.logger.error("Error showing meal details:", error);
      await ctx.answerCbQuery("❌ Ошибка при загрузке деталей приема пищи");
    }
  }

  async handleRemoveDiaryEntry(ctx: any) {
    try {
      const match = ctx.match[0].match(/remove_diary_(.+?)_(.+)/);
      let entryId: number;

      if (match) {
        entryId = parseInt(match[1]);
      } else {
        const oldMatch = ctx.match[0].match(/remove_diary_(.+)/);
        if (!oldMatch) return;
        entryId = parseInt(oldMatch[1]);
      }

      const telegramId = ctx.from.id.toString();
      await this.apiClient.resetDiary(telegramId, entryId);

      await ctx.deleteMessage();
      await ctx.answerCbQuery("✅ Запись удалена из дневника");
    } catch (error) {
      this.logger.error("Error removing diary entry:", error);
      await ctx.answerCbQuery("❌ Ошибка при удалении записи из дневника");
    }
  }
}
