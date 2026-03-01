import { Injectable } from "@nestjs/common";

/**
 * BotUtilsService
 * Utility functions for bot operations
 */
@Injectable()
export class BotUtilsService {
  /**
   * Calculate UTC offset based on Moscow time (UTC+3) and user's selected hour
   * Uses modular arithmetic to correctly handle day boundary transitions
   * @param userHour User's current local hour (0-23)
   * @returns UTC offset string (e.g., "UTC+3", "UTC-5")
   */
  calculateUTCOffset(userHour: number): string {
    const now = new Date();
    const utcHours = now.getUTCHours();

    // Convert UTC to Moscow time (UTC+3)
    const moscowHour = (utcHours + 3) % 24;

    // Calculate offset using modular arithmetic to handle day boundary
    let offset = (userHour - moscowHour + 24) % 24;

    // Normalize to -12 to +12 range
    if (offset > 12) {
      offset -= 24;
    }

    // Convert to UTC by adding Moscow's offset (UTC+3)
    const userUTCOffset = offset + 3;

    // Format as UTC±X
    if (userUTCOffset >= 0) {
      return `UTC+${userUTCOffset}`;
    } else {
      return `UTC${userUTCOffset}`;
    }
  }

  /**
   * Parse range input (e.g., "18-25", "50+", "<13")
   */
  parseRangeInput(input: string): {
    min: number;
    max?: number;
    isValid: boolean;
  } {
    // Handle "<X" format (e.g., "<13", "<30", "<140")
    if (input.startsWith("<")) {
      const num = parseInt(input.slice(1));
      if (!isNaN(num)) {
        return { min: 1, max: num, isValid: true };
      }
    }

    // Handle "X+" format (e.g., "50+", "200+")
    if (input.endsWith("+")) {
      const num = parseInt(input.slice(0, -1));
      if (!isNaN(num)) {
        return { min: num, isValid: true };
      }
    }

    // Handle "X-Y" format (e.g., "18-25", "150-160")
    const dashMatch = input.match(/^(\d+)-(\d+)$/);
    if (dashMatch) {
      const min = parseInt(dashMatch[1]);
      const max = parseInt(dashMatch[2]);
      if (!isNaN(min) && !isNaN(max) && min < max) {
        return { min, max, isValid: true };
      }
    }

    return { min: 0, isValid: false };
  }

  /**
   * Validate age input
   */
  isValidAge(age: number): boolean {
    return age >= 1 && age <= 120;
  }

  /**
   * Validate height input (in cm)
   */
  isValidHeight(height: number): boolean {
    return height >= 100 && height <= 250;
  }

  /**
   * Validate weight input (in kg)
   */
  isValidWeight(weight: number): boolean {
    return weight >= 20 && weight <= 250;
  }

  /**
   * Validate gender input
   */
  isValidGender(gender: string): boolean {
    return ["М", "Ж"].includes(gender);
  }

  /**
   * Validate goal input
   */
  isValidGoal(goal: string): boolean {
    const validGoals = ["Похудение", "Поддержка", "Набор"];
    return validGoals.includes(goal);
  }

  /**
   * Validate activity level input
   */
  isValidActivity(activity: string): boolean {
    const validActivities = [
      "Минимальная активность",
      "Лёгкая активность",
      "Средняя активность",
      "Высокая активность",
    ];
    return validActivities.includes(activity);
  }

  /**
   * Validate timezone hour input
   */
  isValidTimezoneHour(hour: number): boolean {
    return hour >= 0 && hour < 24;
  }

  /**
   * Format calories number with proper spacing
   */
  formatCalories(calories: number): string {
    return calories.toLocaleString("ru-RU");
  }

  /**
   * Build food analysis payload
   */
  buildFoodAnalysisPayload(
    imageUrl: string | null,
    text: string,
    mode: string,
  ): any {
    const payload: any = {
      mode,
    };

    if (imageUrl) {
      payload.imageUrl = imageUrl;
    }

    if (text) {
      payload.text = text;
    }

    return payload;
  }
}
