import { Injectable, Logger } from "@nestjs/common";

/**
 * FoodAnalysisService
 * Handles food analysis data formatting and progress calculations
 */
@Injectable()
export class FoodAnalysisService {
  private readonly logger = new Logger(FoodAnalysisService.name);

  /**
   * Format food analysis response into readable message
   * Supports both API analysis format and history/diary entry format
   */
  formatFoodAnalysis(data: any): string {
    try {
      const { dish, estimated_weight_g = 0, nutrition } = data;

      if (!nutrition || !nutrition.total || !nutrition.per_100g) {
        throw new Error("Invalid nutrition structure");
      }

      const { total, per_100g } = nutrition;

      // Safely extract numeric values with fallback
      const totalCalories = Math.round(Number(total.calories) || 0);
      const totalProtein = Number(total.protein) || 0;
      const totalFat = Number(total.fat) || 0;
      const totalCarbs = Number(total.carbs) || 0;

      const per100Calories = Number(per_100g.calories) || 0;
      const per100Protein = Number(per_100g.protein) || 0;
      const per100Fat = Number(per_100g.fat) || 0;
      const per100Carbs = Number(per_100g.carbs) || 0;

      const weight =
        estimated_weight_g > 0 ? Math.round(estimated_weight_g) : "";
      const weightStr = weight ? `(~${weight}г)` : "";

      return (
        `🍽 ${dish} ${weightStr}\n\n` +
        `На всю порцию:\n` +
        `🔥 Калории: ${totalCalories} ккал\n` +
        `🥩 Белки: ${totalProtein.toFixed(1)} г\n` +
        `🥑 Жиры: ${totalFat.toFixed(1)} г\n` +
        `🥖 Углеводы: ${totalCarbs.toFixed(1)} г\n\n` +
        `На 100г:\n` +
        `🔥 ${per100Calories.toFixed(2)} ккал | Б: ${per100Protein.toFixed(2)} | Ж: ${per100Fat.toFixed(2)} | У: ${per100Carbs.toFixed(2)}`
      );
    } catch (error) {
      this.logger.error("Failed to format food analysis:", error);
      return "Ошибка при форматировании результатов анализа";
    }
  }

  /**
   * Format user profile with progress
   */
  formatUserProfile(profile: any): string {
    try {
      let message = "📋 <b>ВАШ ПРОФИЛЬ</b>\n\n";

      // Personal info
      message += "👤 <b>Личные данные:</b>\n";
      message += `Возраст: ${profile.age}\n`;
      message += `Пол: ${profile.gender}\n`;
      message += `Рост: ${profile.height} см\n`;
      message += `Вес: ${profile.weight} кг\n\n`;

      // Goals and activity
      message += "🎯 <b>Цели:</b>\n";
      message += `Цель: ${profile.goal}\n`;
      message += `Активность: ${profile.activity}\n`;
      message += `Часовой пояс: ${profile.timeZone}\n\n`;

      // No progress summary in profile (kept out by user request)

      return message;
    } catch (error) {
      this.logger.error("Failed to format user profile:", error);
      return "Ошибка при форматировании профиля";
    }
  }

  /**
   * Format onboarding completion message with nutrition targets
   */
  formatOnboardingCompletionMessage(apiResponse: any): string {
    let message =
      "Спасибо! Ваш профиль создан. Теперь вы можете начать использовать бота.";

    // If API returned nutrition targets, include them in the message
    if (
      apiResponse?.targetCalories ||
      apiResponse?.targetProtein ||
      apiResponse?.targetFat ||
      apiResponse?.targetCarbs
    ) {
      message = `Спасибо! Ваш профиль создан.\n\n`;

      if (apiResponse?.targetCalories) {
        message += `🔥 Калории: ${apiResponse.targetCalories} ккал/день\n`;
      }
      if (apiResponse?.targetProtein) {
        message += `🥩 Белки: ${apiResponse.targetProtein.toFixed(1)} г/день\n`;
      }
      if (apiResponse?.targetFat) {
        message += `🥑 Жиры: ${apiResponse.targetFat.toFixed(1)} г/день\n`;
      }
      if (apiResponse?.targetCarbs) {
        message += `🥖 Углеводы: ${apiResponse.targetCarbs.toFixed(1)} г/день\n`;
      }

      message += `\nТеперь вы можете начать использовать бота.`;
    }

    return message;
  }

  /**
   * Generate progress bar visualization
   */
  getProgressBar(percent: number): string {
    // Clamp percent to [0,100] to avoid negative or too-large repeat counts
    const clamped = Math.max(0, Math.min(Math.round(percent), 100));
    const filled = Math.min(Math.round(clamped / 5), 20);
    const empty = 20 - filled;
    const bar = "█".repeat(filled) + "░".repeat(empty);
    return bar;
  }

  /**
   * Format diary summary - grouped view of all meals for the day
   * Shows summary for each meal type and total progress
   */
  formatDiarySummary(diaryEntries: any[], profile: any): string {
    try {
      const grouped = this.groupEntriesByMealType(diaryEntries);
      const mealTypeEmojis = {
        Завтрак: "🍳",
        Обед: "🍲",
        Ужин: "🍽️",
        Перекус: "🍎",
      };

      let message = `📒 <b>Дневник</b> — ${new Date().toLocaleDateString(
        "ru-RU",
        {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        },
      )}\n\n`;

      // Declare totals before the loop
      let totalMealCals = 0;
      let totalMealProtein = 0;
      let totalMealFat = 0;
      let totalMealCarbs = 0;

      // Show each meal type with its summary (skip empty meal types)
      for (const [mealType, entries] of Object.entries(grouped)) {
        if (entries.length === 0) continue; // Skip empty meal types

        const emoji = mealTypeEmojis[mealType] || "🍽️";
        const mealCals = entries.reduce(
          (sum, e) =>
            sum + Math.round(Number(e.nutrition?.total?.calories) || 0),
          0,
        );
        const mealProtein = entries.reduce(
          (sum, e) => sum + (Number(e.nutrition?.total?.protein) || 0),
          0,
        );
        const mealFat = entries.reduce(
          (sum, e) => sum + (Number(e.nutrition?.total?.fat) || 0),
          0,
        );
        const mealCarbs = entries.reduce(
          (sum, e) => sum + (Number(e.nutrition?.total?.carbs) || 0),
          0,
        );

        // Accumulate to totals
        totalMealCals += mealCals;
        totalMealProtein += mealProtein;
        totalMealFat += mealFat;
        totalMealCarbs += mealCarbs;

        message += `${emoji} <b>${mealType}</b>\n`;
        message += `• ${entries.map((e) => e.mealName).join("\n• ")}\n`;
        message += `→ ${mealCals} ккал → Б ${Math.round(mealProtein)} Ж ${Math.round(mealFat)} У ${Math.round(mealCarbs)}\n\n\n\n`;
      }

      // Detailed progress block moved to diary summary (percent + bars)
      if (profile && profile.progress) {
        const prog = profile.progress;
        // Compute progress based on diary totals (so bars match remaining/over values)
        const safePercent = (gained: number, target: number) => {
          if (!target || isNaN(target) || !isFinite(target)) return 0;
          return Math.round((gained / target) * 100);
        };

        // Use server-provided progress values (gained*) to match backend state
        const gainedCalories = Number(prog.gainedCalories) || totalMealCals;
        const gainedProtein = Math.round(
          Number(prog.gainedProtein) || Math.round(totalMealProtein),
        );
        const gainedFat = Math.round(
          Number(prog.gainedFat) || Math.round(totalMealFat),
        );
        const gainedCarbs = Math.round(
          Number(prog.gainedCarbs) || Math.round(totalMealCarbs),
        );

        const caloriesPercent = safePercent(
          gainedCalories,
          prog.targetCalories,
        );
        const proteinPercent = safePercent(gainedProtein, prog.targetProtein);
        const fatPercent = safePercent(gainedFat, prog.targetFat);
        const carbsPercent = safePercent(gainedCarbs, prog.targetCarbs);

        message += "<b>📊 ПРОГРЕСС ЗА ДЕНЬ:\n\n</b>";

        message += "<b>🔥 Калории\n</b>";
        message += `${gainedCalories} / ${prog.targetCalories} ккал (${caloriesPercent}%)\n`;
        message += this.getProgressBar(caloriesPercent) + "\n\n";

        message += "<b>🥩 Белки\n</b>";
        message += `${gainedProtein} / ${Math.round(prog.targetProtein)} г (${proteinPercent}%)\n`;
        message += this.getProgressBar(proteinPercent) + "\n\n";

        message += "<b>🥑 Жиры\n</b>";
        message += `${gainedFat} / ${Math.round(prog.targetFat)} г (${fatPercent}%)\n`;
        message += this.getProgressBar(fatPercent) + "\n\n";

        message += "<b>🥖 Углеводы\n</b>";
        message += `${gainedCarbs} / ${Math.round(prog.targetCarbs)} г (${carbsPercent}%)\n`;
        message += this.getProgressBar(carbsPercent);

        // Also show remaining / over amounts below the progress bars
        // Remaining / over should be calculated from server `gained*` values
        const diffCals = (prog.targetCalories || 0) - gainedCalories;
        const diffProtein = (prog.targetProtein || 0) - gainedProtein;
        const diffFat = (prog.targetFat || 0) - gainedFat;
        const diffCarbs = (prog.targetCarbs || 0) - gainedCarbs;

        message += "\n\n";
        if (diffCals >= 0) {
          message += `⏳ Калорий осталось: ${diffCals} ккал\n`;
        } else {
          message += `⚠️ Перебор калорий: ${Math.abs(diffCals)} ккал\n`;
        }

        if (diffProtein >= 0) {
          message += `⏳ Белков осталось: ${Math.round(diffProtein)} г\n`;
        } else {
          message += `⚠️ Перебор белков: ${Math.round(Math.abs(diffProtein))} г\n`;
        }

        if (diffFat >= 0) {
          message += `⏳ Жиров осталось: ${Math.round(diffFat)} г\n`;
        } else {
          message += `⚠️ Перебор жиров: ${Math.round(Math.abs(diffFat))} г\n`;
        }

        if (diffCarbs >= 0) {
          message += `⏳ Углеводов осталось: ${Math.round(diffCarbs)} г\n`;
        } else {
          message += `⚠️ Перебор углеводов: ${Math.round(Math.abs(diffCarbs))} г\n`;
        }
      }

      message += `\n\n📌 <i>Нажимайте на приёмы пищи ниже, чтобы посмотреть подробнее</i>`;

      return message;
    } catch (error) {
      this.logger.error("Failed to format diary summary:", error);
      return "Ошибка при форматировании дневника";
    }
  }

  /**
   * Format meal details - detailed view of a specific meal type
   * Shows all dishes in the meal with individual nutrition info
   */
  formatMealDetails(mealType: string, entries: any[]): string {
    try {
      const mealTypeEmojis = {
        Завтрак: "🍳",
        Обед: "🍲",
        Ужин: "🍽️",
        Перекус: "🍎",
      };

      const emoji = mealTypeEmojis[mealType] || "🍽️";
      let message = `${emoji} <b>${mealType}</b> — <b>детали</b>\n\n`;

      let totalMealCals = 0;
      let totalMealProtein = 0;
      let totalMealFat = 0;
      let totalMealCarbs = 0;

      // Show each dish
      for (const entry of entries) {
        const cals = Math.round(Number(entry.nutrition?.total?.calories) || 0);
        const protein = Number(entry.nutrition?.total?.protein) || 0;
        const fat = Number(entry.nutrition?.total?.fat) || 0;
        const carbs = Number(entry.nutrition?.total?.carbs) || 0;

        message += `🥘 <b>${entry.mealName}</b>\n`;
        message += `• ${cals} ккал\n`;
        message += `• Б ${protein.toFixed(0)} • Ж ${fat.toFixed(0)} • У ${carbs.toFixed(0)}\n\n`;

        totalMealCals += cals;
        totalMealProtein += protein;
        totalMealFat += fat;
        totalMealCarbs += carbs;
      }

      message += `────────────\n`;
      message += `🔥 <b>Итого:</b> ${totalMealCals} ккал`;

      return message;
    } catch (error) {
      this.logger.error("Failed to format meal details:", error);
      return "Ошибка при форматировании деталей приема пищи";
    }
  }

  /**
   * Group diary entries by meal type
   */
  /**
   * Get list of available meal types from entries
   */
  getAvailableMealTypes(diaryEntries: any[]): string[] {
    const grouped = this.groupEntriesByMealType(diaryEntries);
    const mealTypeOrder = ["Завтрак", "Обед", "Ужин", "Перекус"];
    return mealTypeOrder.filter((mealType) => grouped[mealType].length > 0);
  }

  private groupEntriesByMealType(entries: any[]): { [key: string]: any[] } {
    const grouped: { [key: string]: any[] } = {
      Завтрак: [],
      Обед: [],
      Ужин: [],
      Перекус: [],
    };

    for (const entry of entries) {
      const mealType = entry.mealType || "Перекус";
      if (grouped[mealType]) {
        grouped[mealType].push(entry);
      } else {
        grouped[mealType].push(entry);
      }
    }

    return grouped;
  }
}
