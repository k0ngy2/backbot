import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";
import { BotService } from "./bot.service";
import { URLS } from "../config/urls.config";

/**
 * WebSocket Gateway for real-time bot state synchronization
 *
 * Events:
 * - getBotState: Request current bot state
 * - toggleBot: Toggle bot state (isEnabled)
 * - changeMode: Change bot mode (deployment/test)
 * - botState: Server sends current state to all clients
 * - error: Server sends error messages to client
 *
 * @example
 * const socket = io('{URLS.APP.API_BASE_URL}');
 * socket.emit('getBotState');
 * socket.on('botState', (state) => console.log(state));
 * socket.emit('toggleBot', { isEnabled: true });
 * socket.emit('changeMode', { mode: 'test' });
 */
@WebSocketGateway({
  cors: {
    origin: "*",
  },
})
export class BotGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  private readonly logger = new Logger(BotGateway.name);

  constructor(private readonly botService: BotService) {}

  afterInit(server: Server) {
    this.logger.log("WebSocket Server initialized");
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    // Send current bot state to newly connected client
    this.sendBotStateToClient(client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Get current bot state
   * @event getBotState
   * @returns {Object} { isEnabled: boolean }
   *
   * @example
   * socket.emit('getBotState');
   * socket.on('botState', (state) => console.log(state));
   */
  @SubscribeMessage("getBotState")
  async handleGetBotState(client: Socket) {
    const state = await this.botService.getBotState();
    client.emit("botState", state);
  }

  /**
   * Toggle bot state (enable/disable)
   * @event toggleBot
   * @param {Object} data - { isEnabled: boolean }
   *
   * @example
   * socket.emit('toggleBot', { isEnabled: true });
   * socket.on('botState', (state) => console.log('Updated:', state));
   */
  @SubscribeMessage("toggleBot")
  async handleToggleBot(client: Socket, data: { isEnabled: boolean }) {
    try {
      const newState = await this.botService.toggleBotState(data.isEnabled);
      // Broadcast new state to all clients
      this.server.emit("botState", newState);
    } catch (error) {
      this.logger.error("Failed to toggle bot:", error);
      client.emit("error", { message: "Failed to toggle bot" });
    }
  }

  /**
   * Change bot mode (deployment/test)
   * @event changeMode
   * @param {Object} data - { mode: string }
   *
   * @example
   * socket.emit('changeMode', { mode: 'test' });
   * socket.on('botState', (state) => console.log('Updated:', state));
   */
  @SubscribeMessage("changeMode")
  async handleChangeMode(client: Socket, data: { mode: string }) {
    try {
      const newState = await this.botService.changeBotMode(data.mode);
      // Broadcast new state to all clients
      this.server.emit("botState", newState);
    } catch (error) {
      this.logger.error("Failed to change mode:", error);
      client.emit("error", { message: "Failed to change mode" });
    }
  }

  /**
   * Send bot state to a specific client
   * @private
   * @param {Socket} client - The socket client to send state to
   */
  private async sendBotStateToClient(client: Socket) {
    try {
      const state = await this.botService.getBotState();
      client.emit("botState", state);
    } catch (error) {
      this.logger.error("Failed to send bot state:", error);
    }
  }

  /**
   * Broadcast bot state to all connected clients
   * @public
   */
  async broadcastBotState() {
    try {
      const state = await this.botService.getBotState();
      this.server.emit("botState", state);
    } catch (error) {
      this.logger.error("Failed to broadcast bot state:", error);
    }
  }
}
