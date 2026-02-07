import { Controller, Get, Post, Body, Inject } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from "@nestjs/swagger";
import { BotService } from "./bot.service";
import { BotGateway } from "./bot.gateway";

@ApiTags("Bot")
@Controller("api/bot")
export class BotController {
  constructor(
    private readonly botService: BotService,
    private readonly botGateway: BotGateway,
  ) {}

  /**
   * Get current bot state
   */
  @Get("/state")
  @ApiOperation({
    summary: "Get bot state",
    description: "Retrieve the current state of the bot from the database",
  })
  @ApiResponse({
    status: 200,
    type: Object,
    example: {
      isEnabled: true,
      mode: "deployment",
    },
  })
  async getState() {
    return await this.botService.getBotState();
  }

  /**
   * Toggle bot state
   */
  @Post("/toggle")
  @ApiOperation({
    summary: "Toggle bot state",
    description: "Enable or disable the bot and save state to database",
  })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        isEnabled: {
          type: "boolean",
          example: true,
          description: "Set bot enabled status",
        },
      },
      required: ["isEnabled"],
    },
  })
  @ApiResponse({
    status: 201,
    type: Object,
    example: {
      isEnabled: true,
      mode: "deployment",
    },
  })
  async toggleBot(@Body() data: { isEnabled: boolean }) {
    const state = await this.botService.toggleBotState(data.isEnabled);
    // Notify all WebSocket clients about the change
    await this.botGateway.broadcastBotState();
    return state;
  }

  /**
   * Enable bot
   */
  @Post("/enable")
  @ApiOperation({
    summary: "Enable bot",
    description: "Start the Telegram bot and set isEnabled to true",
  })
  @ApiResponse({
    status: 201,
    type: Object,
    example: {
      isEnabled: true,
      mode: "deployment",
    },
  })
  async enableBot() {
    const state = await this.botService.toggleBotState(true);
    // Notify all WebSocket clients about the change
    await this.botGateway.broadcastBotState();
    return state;
  }

  /**
   * Disable bot
   */
  @Post("/disable")
  @ApiOperation({
    summary: "Disable bot",
    description: "Stop the Telegram bot and set isEnabled to false",
  })
  @ApiResponse({
    status: 201,
    type: Object,
    example: {
      isEnabled: false,
      mode: "deployment",
    },
  })
  async disableBot() {
    const state = await this.botService.toggleBotState(false);
    // Notify all WebSocket clients about the change
    await this.botGateway.broadcastBotState();
    return state;
  }

  /**
   * Change bot mode
   */
  @Post("/mode")
  @ApiOperation({
    summary: "Change bot mode",
    description: "Change bot mode to 'development' or 'test'",
  })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        mode: {
          type: "string",
          enum: ["deployment", "test"],
          example: "test",
          description: "Bot mode",
        },
      },
      required: ["mode"],
    },
  })
  @ApiResponse({
    status: 201,
    type: Object,
    example: {
      isEnabled: true,
      mode: "test",
    },
  })
  async changeMode(@Body() data: { mode: string }) {
    const state = await this.botService.changeBotMode(data.mode);
    // Notify all WebSocket clients about the change
    await this.botGateway.broadcastBotState();
    return state;
  }
}
