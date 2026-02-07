import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getHello(): string {
    return "Welcome to EatBot! Use WebSocket or REST API to control the bot.";
  }
}
