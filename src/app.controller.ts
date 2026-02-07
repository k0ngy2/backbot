import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { AppService } from "./app.service";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: "Health check",
    description: "Check if the server is running",
  })
  @ApiResponse({ status: 200, description: "Server is running", type: String })
  getHello(): string {
    return this.appService.getHello();
  }
}
