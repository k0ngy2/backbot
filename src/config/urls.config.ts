/**
 * Application URLs Configuration
 * Centralized management of all external API endpoints and service URLs
 */

export const URLS = {
  // Telegram API
  TELEGRAM: {
    API_FILE_BASE: "https://api.telegram.org/file/bot",
  },

  // Food Analysis Service
  FOOD_ANALYSIS: {
    BASE_URL: "https://eatbotbackserver.onrender.com/",
    ANALYZE_ENDPOINT: "/food-analysis/analyze",
    get ANALYZE_FULL_URL() {
      return `${this.BASE_URL}${this.ANALYZE_ENDPOINT}`;
    },
  },

  // Application Services
  APP: {
    API_BASE_URL: "http://localhost:3000",
    API_DOCS: "http://localhost:3000/api",
  },
};

export default URLS;
