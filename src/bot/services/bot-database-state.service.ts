import { Injectable, Logger } from "@nestjs/common";
import { DatabaseService } from "../../database/database.service";

/**
 * BotDatabaseStateService
 * Manages bot state in the database (enable/disable, mode)
 */
@Injectable()
export class BotDatabaseStateService {
  private readonly logger = new Logger(BotDatabaseStateService.name);

  constructor(private readonly db: DatabaseService) {}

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

      return bot;
    } catch (error) {
      this.logger.error("Failed to initialize bot state:", error);
      return null;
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
            isEnabled: isEnabled,
          },
        });
      } else {
        await this.db.bot.update({
          where: { id: Number(bot.id) },
          data: {
            isEnabled: isEnabled,
          },
        });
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
            mode: mode,
          },
        });
      } else {
        await this.db.bot.update({
          where: { id: Number(bot.id) },
          data: {
            mode: mode,
          },
        });
      }

      return await this.getBotState();
    } catch (error) {
      this.logger.error("Failed to change bot mode:", error);
      throw error;
    }
  }
}
