import { Injectable } from "@nestjs/common";
import { Markup } from "telegraf";

/**
 * BotKeyboardService
 * Handles all keyboard and button generation for the bot
 */
@Injectable()
export class BotKeyboardService {
  /**
   * Get main menu keyboard
   */
  getMainMenuKeyboard() {
    return Markup.keyboard([
      ["🥗 Посчитать калории"],
      ["📔 Дневник", "📊 История"],
      ["📈 Посмотреть график", "⚙️ Профиль"],
    ]).resize();
  }

  /**
   * Get gender selection keyboard
   */
  getGenderKeyboard() {
    return Markup.keyboard([["М", "Ж"]]).resize();
  }

  /**
   * Get gender keyboard with back button
   */
  getGenderKeyboardWithBack() {
    return Markup.keyboard([["М", "Ж"], ["⬅️ Назад"]]).resize();
  }

  /**
   * Get goal selection keyboard
   */
  getGoalKeyboard() {
    return Markup.keyboard([["Похудение"], ["Поддержка"], ["Набор"]]).resize();
  }

  /**
   * Get goal keyboard with back button
   */
  getGoalKeyboardWithBack() {
    return Markup.keyboard([
      ["Похудение"],
      ["Поддержка"],
      ["Набор"],
      ["⬅️ Назад"],
    ]).resize();
  }

  /**
   * Get activity level keyboard
   */
  getActivityKeyboard() {
    return Markup.keyboard([
      ["Минимальная активность"],
      ["Лёгкая активность"],
      ["Средняя активность"],
      ["Высокая активность"],
    ]).resize();
  }

  /**
   * Get activity level keyboard with back button
   */
  getActivityKeyboardWithBack() {
    return Markup.keyboard([
      ["Минимальная активность"],
      ["Лёгкая активность"],
      ["Средняя активность"],
      ["Высокая активность"],
      ["⬅️ Назад"],
    ]).resize();
  }

  /**
   * Get timezone buttons (0-23)
   */
  getTimezoneKeyboard() {
    const timezoneButtons = [];
    for (let i = 0; i < 24; i += 2) {
      const hour1 = String(i).padStart(2, "0");
      const hour2 = String(i + 1).padStart(2, "0");
      if (i + 1 < 24) {
        timezoneButtons.push([hour1, hour2]);
      } else {
        timezoneButtons.push([hour1]);
      }
    }
    return Markup.keyboard(timezoneButtons).resize();
  }

  /**
   * Generate range buttons for specified type
   * @param type "age" | "height" | "weight"
   * @returns Keyboard with range options
   */
  getRangeButtonsKeyboard(type: "age" | "height" | "weight", withBack = false) {
    const buttons = this.getRangeButtons(type);
    if (withBack) {
      buttons.push(["⬅️ Назад"]);
    }
    return Markup.keyboard(buttons).resize();
  }

  /**
   * Get range buttons array for specified type
   * @param type "age" | "height" | "weight"
   * @returns Array of button rows with range options
   */
  private getRangeButtons(type: "age" | "height" | "weight"): string[][] {
    switch (type) {
      case "age":
        return [["<13"], ["13-18"], ["18-25"], ["25-35"], ["35-50"], ["50+"]];
      case "height":
        return [
          ["<140"],
          ["140-150"],
          ["150-160"],
          ["160-170"],
          ["170-180"],
          ["180-190"],
          ["190-200"],
          ["200+"],
        ];
      case "weight":
        return [
          ["<30"],
          ["30-40"],
          ["40-60"],
          ["60-80"],
          ["80-100"],
          ["100-120"],
          ["120+"],
        ];
      default:
        return [];
    }
  }

  /**
   * Generate detail buttons for selected range
   * @param type "age" | "height" | "weight"
   * @param min Range minimum
   * @param max Range maximum (null for "+" ranges)
   * @returns Keyboard with individual values + back button
   */
  getDetailButtonsKeyboard(
    type: "age" | "height" | "weight",
    min: number,
    max?: number,
  ) {
    const buttons = this.getDetailButtons(type, min, max);
    return Markup.keyboard(buttons).resize();
  }

  /**
   * Generate detail buttons array
   */
  private getDetailButtons(
    type: "age" | "height" | "weight",
    min: number,
    max?: number,
  ): string[][] {
    const buttons: string[][] = [];
    const rowSize = type === "age" ? 5 : 4;
    let row: string[] = [];

    const actualMax =
      max ?? (type === "age" ? 100 : type === "height" ? 250 : 250);

    for (let i = min; i <= actualMax; i++) {
      row.push(String(i));
      if (row.length === rowSize) {
        buttons.push([...row]);
        row = [];
      }
    }

    if (row.length > 0) {
      buttons.push(row);
    }

    buttons.push(["⬅️ Назад"]);
    return buttons;
  }

  /**
   * Get edit profile menu keyboard
   */
  getEditProfileMenuKeyboard() {
    return Markup.keyboard([
      ["👤 Возраст", "🧬 Пол"],
      ["📏 Рост", "⚖️ Вес"],
      ["🎯 Цель", "💪 Активность"],
      ["🕐 Часовой пояс"],
      ["⬅️ Назад"],
    ]).resize();
  }

  /**
   * Get edit profile inline keyboard button
   */
  getEditProfileButton() {
    return Markup.inlineKeyboard([
      [Markup.button.callback("✏️ Изменить", "edit_profile")],
    ]);
  }

  /**
   * Get start onboarding keyboard
   */
  getStartOnboardingKeyboard() {
    return Markup.keyboard([["Начать"]]).resize();
  }

  /**
   * Get referral code input keyboard
   */
  getReferralCodeKeyboard() {
    return Markup.keyboard([["✅ Ввести реф код"], ["⏭️ Пропустить"]]).resize();
  }

  /**
   * Get keyboard with single button "/start" for re-registration
   */
  getRestartKeyboard() {
    return Markup.keyboard([["/start"]]).resize();
  }

  /**
   * Get continue analysis keyboard (after food analysis)
   */
  getContinueAnalysisKeyboard() {
    return Markup.keyboard([["🥗 Посчитать калории"], ["⚙️ Профиль"]]).resize();
  }

  /**
   * Get post-analysis action keyboard (ignore, add to diary, or continue to history)
   */
  getPostAnalysisKeyboard() {
    return Markup.keyboard([
      ["❌ Не учитывать"],
      ["📔 Добавить в дневник"],
      ["➡️ Продолжить"],
    ]).resize();
  }

  /**
   * Get meal type selection keyboard
   */
  getMealTypeKeyboard() {
    return Markup.keyboard([
      ["🌅 Завтрак", "🌞 Обед"],
      ["🌙 Ужин", "🍪 Перекус"],
    ]).resize();
  }

  /**
   * Get remove entry button (for diary and history)
   */
  getRemoveEntryButton(entryId: number, isInDiary: boolean = false) {
    const buttons = [
      [Markup.button.callback("🗑️ Удалить", `remove_history_${entryId}`)],
    ];
    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get year selection keyboard
   */
  getYearSelectKeyboard(years: number[], showBack: boolean = false) {
    const buttons = years.map((year) => [
      Markup.button.callback(year.toString(), `year_${year}`),
    ]);
    if (showBack) {
      buttons.push([Markup.button.callback("⬅️ Назад", "back_to_history")]);
    }
    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get month selection keyboard
   */
  getMonthSelectKeyboard(months: number[], showViewYears: boolean = false) {
    const monthNames = [
      "Январь",
      "Февраль",
      "Март",
      "Апрель",
      "Май",
      "Июнь",
      "Июль",
      "Август",
      "Сентябрь",
      "Октябрь",
      "Ноябрь",
      "Декабрь",
    ];
    const buttons = months.map((month) => [
      Markup.button.callback(monthNames[month - 1], `month_${month}`),
    ]);
    if (showViewYears) {
      buttons.push([Markup.button.callback("📅 Смотреть года", "view_years")]);
    }
    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get chart period selection keyboard (year/month/week/day)
   */
  getChartPeriodKeyboard() {
    return Markup.inlineKeyboard([
      [Markup.button.callback("За год", "/chart year")],
      [Markup.button.callback("За месяц", "/chart month")],
      [Markup.button.callback("За неделю", "/chart week")],
      [Markup.button.callback("За день", "/chart day")],
    ]);
  }

  /**
   * Get day selection keyboard
   */
  getDaySelectKeyboard(
    days: number[],
    showViewMonths: boolean = false,
    showViewYears: boolean = false,
  ) {
    const buttons = [];
    for (let i = 0; i < days.length; i += 7) {
      const row = days
        .slice(i, i + 7)
        .map((day) => Markup.button.callback(day.toString(), `day_${day}`));
      buttons.push(row);
    }
    if (showViewMonths || showViewYears) {
      const navButtons = [];
      if (showViewMonths) {
        navButtons.push(
          Markup.button.callback("📅 Смотреть месяца", "view_months"),
        );
      }
      if (showViewYears) {
        navButtons.push(
          Markup.button.callback("📅 Смотреть года", "view_years"),
        );
      }
      buttons.push(navButtons);
    }
    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get month view keyboard (after day selection to return to month choice)
   */
  getMonthViewKeyboard() {
    return Markup.inlineKeyboard([
      [Markup.button.callback("📅 Смотреть месяца", "view_months")],
    ]);
  }

  /**
   * Get referral program inline buttons
   */
  getReferralProgramKeyboard(referralCode: string) {
    const refLink = `https://t.me/callorixBot?start=${referralCode}`;
    const buttons = [
      [
        Markup.button.callback(
          "🔗 Скопировать мою реф ссылку",
          `copy_ref_link|${refLink}`,
        ),
      ],
      [
        Markup.button.callback(
          "🔗 Скопировать мой реф код",
          `copy_ref_code|${referralCode}`,
        ),
      ],
    ];
    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get support keyboard with link to support chat
   */
  getSupportKeyboard() {
    return Markup.inlineKeyboard([
      [
        Markup.button.url(
          "💬 Написать в поддержку",
          "https://t.me/CallorixSupport",
        ),
      ],
    ]);
  }

  /**
   * Get diary overview keyboard - buttons to expand available meal types
   */
  getDiaryOverviewKeyboard(availableMealTypes: string[] = []) {
    const mealTypeButtons = {
      Завтрак: [Markup.button.callback("🍳 Завтрак", "expand_breakfast")],
      Обед: [Markup.button.callback("🍲 Обед", "expand_lunch")],
      Ужин: [Markup.button.callback("🍽️ Ужин", "expand_dinner")],
      Перекус: [Markup.button.callback("🍎 Перекус", "expand_snack")],
    };

    const buttons: any[][] = [];

    // If no available meal types provided, show all
    if (availableMealTypes.length === 0) {
      availableMealTypes = ["Завтрак", "Обед", "Ужин", "Перекус"];
    }

    // Create rows of 2 buttons each
    for (let i = 0; i < availableMealTypes.length; i += 2) {
      const row = [
        mealTypeButtons[availableMealTypes[i]][0],
        availableMealTypes[i + 1]
          ? mealTypeButtons[availableMealTypes[i + 1]][0]
          : null,
      ].filter((btn) => btn !== null);
      buttons.push(row);
    }

    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get meal details keyboard - button to delete a dish
   */
  getMealDetailsDeleteKeyboard(entries: any[], mealType: string) {
    const buttons = [
      [
        Markup.button.callback(
          "🗑️ Удалить блюдо",
          `select_dish_to_delete_${mealType}`,
        ),
      ],
      [Markup.button.callback("⬅️ Назад", "back_to_diary_summary")],
    ];

    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get meal details keyboard - buttons for each dish to select which one to delete
   */
  getMealDetailsSelectDishKeyboard(entries: any[], mealType: string) {
    const buttons = entries.map((entry) => [
      Markup.button.callback(
        `🗑️ ${entry.mealName}`,
        `delete_diary_${entry.id}_${mealType}`,
      ),
    ]);

    buttons.push([
      Markup.button.callback(
        "⬅️ Назад к приёму пищи",
        `show_meal_details_${mealType}`,
      ),
    ]);

    return Markup.inlineKeyboard(buttons);
  }

  /**
   * Get back to diary keyboard
   */
  getBackToDiaryKeyboard() {
    return Markup.inlineKeyboard([
      [Markup.button.callback("⬅️ Назад в дневник", "show_diary")],
    ]);
  }
}
