/**
 * Application URLs Configuration
 * Centralized management of all external API endpoints and service URLs
 */

export const URLS = {
  // Telegram API
  TELEGRAM: {
    API_FILE_BASE: "https://api.telegram.org/file/bot",
  },

  // External Backend API Base
  EXTERNAL_API: {
    BASE_URL: "http://localhost:4000",
  },

  // Food Analysis Service
  FOOD_ANALYSIS: {
    BASE_URL: "http://localhost:4000",
    ANALYZE_ENDPOINT: "/food-analysis/analyze",
    get ANALYZE_FULL_URL() {
      return `${this.BASE_URL}${this.ANALYZE_ENDPOINT}`;
    },
  },

  // Users API Service
  USERS_API: {
    BASE_URL: "http://localhost:4000",
    ENDPOINT: "/users",
    get FULL_URL() {
      return `${this.BASE_URL}${this.ENDPOINT}`;
    },
    get BY_TELEGRAM_URL() {
      return `${this.BASE_URL}/users/by-telegram`;
    },
    PROFILE_ENDPOINT: "/profile",
    get PROFILE_BASE_URL() {
      return `${this.BASE_URL}${this.PROFILE_ENDPOINT}`;
    },
  },

  // Application Services
  APP: {
    API_BASE_URL: "http://localhost:3000",
    API_DOCS: "http://localhost:3000/api",
  },

  // Diary API Service
  DIARY: {
    BASE_URL: "http://localhost:4000",
    ENDPOINT: "/diary",
    get FULL_URL() {
      return `${this.BASE_URL}${this.ENDPOINT}`;
    },
    get ADD_TO_DIARY_URL() {
      return `${this.BASE_URL}/diary/add-to-diary`;
    },
    get CONTINUE_URL() {
      return `${this.BASE_URL}/diary/continue`;
    },
    getRemoveUrl(telegramId: string, entryId: number) {
      return `${this.BASE_URL}/diary/${telegramId}/remove/${entryId}`;
    },
  },

  // History API Service
  HISTORY: {
    BASE_URL: "http://localhost:4000",
    ENDPOINT: "/history",
    get FULL_URL() {
      return `${this.BASE_URL}${this.ENDPOINT}`;
    },
  },

  // Referrals API Service
  REFERRALS: {
    BASE_URL: "http://localhost:4000",
    ENDPOINT: "/referrals",
    get FULL_URL() {
      return `${this.BASE_URL}${this.ENDPOINT}`;
    },
    get INFO_URL() {
      return `${this.BASE_URL}${this.ENDPOINT}`;
    },
    get MY_REFERRALS_ENDPOINT() {
      return `${this.ENDPOINT}/my-referrals`;
    },
  },
};

export default URLS;
