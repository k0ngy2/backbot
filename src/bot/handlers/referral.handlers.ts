import { Logger } from "@nestjs/common";

export class ReferralHandler {
  constructor(
    private apiClient: any,
    private keyboard: any,
    private logger: Logger,
  ) {}

  async handleReferralProgramCommand(ctx: any) {
    try {
      if (ctx.callbackQuery) await ctx.answerCbQuery();

      const telegramId = ctx.from.id.toString();
      const userExists = await this.apiClient.checkUserExists(telegramId);

      if (!userExists) {
        await ctx.reply(
          "❌ Вы не зарегистрированы. Пожалуйста, нажмите /start для регистрации.",
          this.keyboard.getRestartKeyboard(),
        );
        return;
      }

      const referralInfo = await this.apiClient.getReferralInfo(telegramId);
      const refLink = `https://t.me/callorixBot?start=${referralInfo.referralCode}`;

      const message = `🎁 <b>Реферальная программа</b>\n\n🔑 Ваш реферальный код: <code>${referralInfo.referralCode}</code>\n🔗 Реферальная ссылка: <code>${refLink}</code>\n${referralInfo.usedReferralCode ? `\n💰 Код которым вы были приглашены: <code>${referralInfo.usedReferralCode}</code>` : ""}\n\n👥 Приглашено пользователей: ${referralInfo.referralsCount}\n💳 Платежей от рефералов: ${referralInfo.paymentsCount}\n💵 Начислено бонусов: ${referralInfo.bonusAccrued} ₽\n\n<b>ℹ️ Важная информация о реферальных кодах:</b>\n\n• Код можно ввести <b>только при регистрации.</b>\n• При использовании реферальной ссылки <b>код присваивается автоматически.</b>\n• После регистрации <b>код нельзя изменить или удалить.</b>\n`;

      await ctx.replyWithHTML(
        message,
        this.keyboard.getReferralProgramKeyboard(referralInfo.referralCode),
      );
    } catch (error) {
      this.logger.error("Error fetching referral info:", error);
      await ctx.reply(
        "❌ Ошибка при загрузке информации о реферальной программе. Пожалуйста, попробуйте ещё раз.",
        this.keyboard.getMainMenuKeyboard(),
      );
    }
  }

  async handleCopyRefLink(ctx: any) {
    try {
      const match = ctx.match[0].match(/copy_ref_link\|(.+)/);
      if (!match) return;

      const refLink = match[1];
      await ctx.answerCbQuery(`Ссылка скопирована: ${refLink}`, {
        show_alert: true,
      });
    } catch (error) {
      this.logger.error("Error copying ref link:", error);
      await ctx.answerCbQuery("❌ Ошибка при копировании ссылки", {
        show_alert: true,
      });
    }
  }

  async handleCopyRefCode(ctx: any) {
    try {
      const match = ctx.match[0].match(/copy_ref_code\|(.+)/);
      if (!match) return;

      const refCode = match[1];
      await ctx.answerCbQuery(`Код скопирован: ${refCode}`, {
        show_alert: true,
      });
    } catch (error) {
      this.logger.error("Error copying ref code:", error);
      await ctx.answerCbQuery("❌ Ошибка при копировании кода", {
        show_alert: true,
      });
    }
  }
}
