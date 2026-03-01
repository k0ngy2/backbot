import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { BotService } from "./bot.service";
import { BotController } from "./bot.controller";
import { BotGateway } from "./bot.gateway";
import { BotKeyboardService } from "./services/bot-keyboard.service";
import { BotApiClientService } from "./services/bot-api-client.service";
import { BotStateManagerService } from "./services/bot-state-manager.service";
import { BotOnboardingService } from "./services/bot-onboarding.service";
import { BotProfileService } from "./services/bot-profile.service";
import { BotDatabaseStateService } from "./services/bot-database-state.service";
import { BotUtilsService } from "./services/bot-utils.service";
import { FoodAnalysisService } from "./services/food-analysis.service";

@Module({
  imports: [DatabaseModule],
  controllers: [BotController],
  providers: [
    BotService,
    BotGateway,
    BotKeyboardService,
    BotApiClientService,
    BotStateManagerService,
    BotOnboardingService,
    BotProfileService,
    BotDatabaseStateService,
    BotUtilsService,
    FoodAnalysisService,
  ],
  exports: [BotService, BotGateway],
})
export class BotModule {}
