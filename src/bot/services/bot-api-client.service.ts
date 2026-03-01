import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";
import { URLS } from "../../config/urls.config";

/**
 * BotApiClientService
 * Handles all external API communication
 */
@Injectable()
export class BotApiClientService {
  private readonly logger = new Logger(BotApiClientService.name);

  /**
   * Get or create user on external API
   */
  async getOrCreateUser(telegramId: string) {
    try {
      const url = `${URLS.USERS_API.BY_TELEGRAM_URL}/${telegramId}`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url);

      this.logger.debug(`[API Response] GET ${url} - Status: 200, User found`);
      this.logger.log(
        `[API Data] User found - ${JSON.stringify(response.data)}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        this.logger.debug(
          `[API Response] GET ${URLS.USERS_API.BY_TELEGRAM_URL}/${telegramId} - Status: 404, User not found`,
        );
      } else {
        this.logger.debug(
          `[API Error] GET ${URLS.USERS_API.BY_TELEGRAM_URL}/${telegramId} - ${error}`,
        );
      }
      return null;
    }
  }

  /**
   * Check if user exists on external API
   */
  async checkUserExists(telegramId: string): Promise<boolean> {
    try {
      const url = `${URLS.USERS_API.BY_TELEGRAM_URL}/${telegramId}`;
      this.logger.debug(`[API Request] GET ${url} (Check existence)`);

      await axios.get(url);

      this.logger.debug(`[API Response] User exists - Status: 200`);
      return true;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        this.logger.debug(`[API Response] User does not exist - Status: 404`);
        return false;
      }
      this.logger.error(`Failed to check user existence: ${error}`);
      return false;
    }
  }

  /**
   * Save user data to external API
   */
  async saveUserData(userId: number, onboardingData: any) {
    try {
      const url = URLS.USERS_API.FULL_URL;

      const payload = {
        telegramId: userId.toString(),
        age: onboardingData.age,
        height: onboardingData.height,
        weight: onboardingData.weight,
        gender: onboardingData.gender,
        goal: onboardingData.goal,
        activity: onboardingData.activity,
        timeZone: onboardingData.timeZone,
        mode: onboardingData.mode,
      };

      // Add referral code if it exists
      if (onboardingData.referralCode) {
        payload["usedReferralCode"] = onboardingData.referralCode;
      }

      this.logger.debug(`[API Request] POST ${url}`);
      this.logger.debug(`[API Payload] ${JSON.stringify(payload)}`);

      const response = await axios.post(url, payload, {
        timeout: 30000,
      });

      this.logger.debug(
        `[API Response] POST ${url} - Status: 201, User created`,
      );
      this.logger.debug(`[API Response Data] ${JSON.stringify(response.data)}`);
      this.logger.log(`✅ User ${userId} saved to API server`);
      this.logger.log(
        `[API Data] Full user response: ${JSON.stringify(response.data)}`,
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `❌ API Error saving user: POST ${error.config?.url}`,
        );
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
        this.logger.debug(
          `   Error Data: ${JSON.stringify(error.response?.data)}`,
        );
      } else {
        this.logger.error(`❌ Failed to save user data: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Fetch user profile from API
   */
  async getUserProfile(telegramId: string) {
    try {
      const url = `${URLS.USERS_API.PROFILE_BASE_URL}/${telegramId}`;

      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url, {
        timeout: 30000,
      });

      this.logger.debug(`[API Response] GET ${url} - Status: 200`);
      this.logger.debug(`[API Data] ${JSON.stringify(response.data)}`);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `❌ API Error fetching profile: GET ${error.config?.url}`,
        );
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
        this.logger.debug(
          `   Error Data: ${JSON.stringify(error.response?.data)}`,
        );
      } else {
        this.logger.error(`❌ Failed to fetch profile: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Update user profile field
   */
  async updateUserField(telegramId: string, updateData: Record<string, any>) {
    try {
      const url = `${URLS.USERS_API.PROFILE_BASE_URL}/${telegramId}`;
      this.logger.debug(`[API Request] PATCH ${url}`);
      this.logger.debug(`[API Payload] ${JSON.stringify(updateData)}`);

      const response = await axios.patch(url, updateData, {
        timeout: 30000,
      });

      this.logger.debug(`[API Response] PATCH Status: 200`);
      this.logger.debug(`[API Data] ${JSON.stringify(response.data)}`);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error updating field: ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
      } else {
        this.logger.error(`❌ Failed to update field: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Send food analysis request to backend server
   */
  async analyzeFood(payload: any) {
    try {
      const url = URLS.FOOD_ANALYSIS.ANALYZE_FULL_URL;
      this.logger.debug(`[API Request] POST ${url}`);
      this.logger.debug(`[API Payload] ${JSON.stringify(payload)}`);

      const response = await axios.post(url, payload, {
        timeout: 60000,
      });

      this.logger.debug(`[API Response] POST ${url} - Status: 200`);
      this.logger.debug(`[API Data] ${JSON.stringify(response.data)}`);
      this.logger.log(`✅ Food analysis completed`);
      this.logger.log(
        `[API Data] Full analysis response: ${JSON.stringify(response.data)}`,
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: POST ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
        this.logger.debug(
          `   Error Data: ${JSON.stringify(error.response?.data)}`,
        );
      } else {
        this.logger.error(`❌ Failed to send analysis request: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Add food entry to diary
   */
  async addToDiary(data: {
    telegramId: string;
    mealName: string;
    mealType: string;
    nutrition: {
      per_100g?: {
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
      };
      total?: { calories: number; protein: number; fat: number; carbs: number };
    };
  }) {
    try {
      const url = URLS.DIARY.ADD_TO_DIARY_URL;
      this.logger.debug(`[API Request] POST ${url}`);
      this.logger.debug(`[API Payload] ${JSON.stringify(data)}`);

      const response = await axios.post(url, data, {
        timeout: 30000,
      });

      this.logger.log(
        `✅ Food entry added to diary for user ${data.telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: POST ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
      } else {
        this.logger.error(`❌ Failed to add to diary: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Continue diary (add to history only)
   */
  async continueDiary(data: {
    telegramId: string;
    mealName: string;
    mealType: string;
    nutrition: {
      per_100g?: {
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
      };
      total?: { calories: number; protein: number; fat: number; carbs: number };
    };
  }) {
    try {
      const url = URLS.DIARY.CONTINUE_URL;
      this.logger.debug(`[API Request] POST ${url}`);
      this.logger.debug(`[API Payload] ${JSON.stringify(data)}`);

      const response = await axios.post(url, data, {
        timeout: 30000,
      });

      this.logger.log(
        `✅ Food entry added to history for user ${data.telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: POST ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
        this.logger.error(`   Message: ${error.message}`);
      } else {
        this.logger.error(`❌ Failed to continue diary: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Get current diary for user
   */
  async getDiary(telegramId: string) {
    try {
      const url = `${URLS.DIARY.FULL_URL}/${telegramId}`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url);

      this.logger.log(`✅ Diary retrieved for user ${telegramId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: GET ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to get diary: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Get full history for user
   */
  async getHistory(telegramId: string) {
    try {
      const url = `${URLS.HISTORY.FULL_URL}/${telegramId}`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url);

      this.logger.log(`✅ History retrieved for user ${telegramId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: GET ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to get history: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Get history by date range
   */
  async getHistoryByDateRange(
    telegramId: string,
    startDate: Date,
    endDate: Date,
  ) {
    try {
      const url = `${URLS.HISTORY.FULL_URL}/${telegramId}/date-range?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url);

      this.logger.log(
        `✅ History by date range retrieved for user ${telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: GET ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to get history by date range: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Remove entry from diary
   */
  async removeDiaryEntry(telegramId: string, entryId: number) {
    try {
      const url = `${URLS.DIARY.FULL_URL}/${telegramId}/remove/${entryId}`;
      this.logger.debug(`[API Request] POST ${url}`);

      const response = await axios.post(url, {});

      this.logger.log(
        `✅ Entry ${entryId} removed from diary for user ${telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: POST ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      }
      throw error;
    }
  }

  /**
   * Delete entry from history
   */
  async deleteHistoryEntry(telegramId: string, entryId: number) {
    try {
      const url = `${URLS.HISTORY.FULL_URL}/${telegramId}/${entryId}`;
      this.logger.debug(`[API Request] DELETE ${url}`);

      const response = await axios.delete(url);

      this.logger.log(
        `✅ Entry ${entryId} deleted from history for user ${telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: DELETE ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to delete history entry: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Reset diary (remove entry from diary)
   */
  async resetDiary(telegramId: string, entryId: number) {
    try {
      const url = URLS.DIARY.getRemoveUrl(telegramId, entryId);
      this.logger.debug(`[API Request] POST ${url}`);

      const response = await axios.post(url, {});

      this.logger.log(
        `✅ Diary entry ${entryId} removed for user ${telegramId}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: POST ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to remove diary entry: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Get referral information for user
   */
  async getReferralInfo(telegramId: string) {
    try {
      const url = `${URLS.REFERRALS.INFO_URL}/${telegramId}`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url, {
        timeout: 30000,
      });

      this.logger.debug(`[API Response] GET ${url} - Status: 200`);
      this.logger.debug(`[API Data] ${JSON.stringify(response.data)}`);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: GET ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to get referral info: ${error}`);
      }
      throw error;
    }
  }

  /**
   * Get referrals list for user
   */
  async getMyReferrals(telegramId: string) {
    try {
      const url = `${URLS.REFERRALS.INFO_URL}/${telegramId}/my-referrals`;
      this.logger.debug(`[API Request] GET ${url}`);

      const response = await axios.get(url, {
        timeout: 30000,
      });

      this.logger.debug(`[API Response] GET ${url} - Status: 200`);
      this.logger.debug(`[API Data] ${JSON.stringify(response.data)}`);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`❌ API Error: GET ${error.config?.url}`);
        this.logger.error(`   Status: ${error.response?.status}`);
      } else {
        this.logger.error(`❌ Failed to get my referrals: ${error}`);
      }
      throw error;
    }
  }
}
