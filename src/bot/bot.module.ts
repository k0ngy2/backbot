import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { BotService } from "./bot.service";
import { BotController } from "./bot.controller";
import { BotGateway } from "./bot.gateway";

@Module({
  imports: [DatabaseModule],
  controllers: [BotController],
  providers: [BotService, BotGateway],
  exports: [BotService, BotGateway],
})
export class BotModule {}
