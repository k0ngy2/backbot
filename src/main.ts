import { NestFactory } from "@nestjs/core";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { URLS } from "./config/urls.config";
import { findAvailablePort } from "./utils/find-available-port";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  // Setup Swagger
  const config = new DocumentBuilder()
    .setTitle("EatBot API")
    .setDescription("Telegram Bot Control API with WebSocket Support")
    .setVersion("1.0.0")
    .addTag("Bot", "Bot management endpoints")
    .addTag("Health", "Health check endpoints")
    .setExternalDoc("Full Documentation", "/api-docs")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: "alpha",
      operationsSorter: "alpha",
    },
  });

  // Get port from environment variable or use default
  const preferredPort = parseInt(process.env.PORT || "3000", 10);

  // Find available port if preferred port is occupied
  const port = await findAvailablePort(preferredPort);

  await app.listen(port);

  const baseUrl = `http://localhost:${port}`;
  console.log(`✅ Bot service running on ${baseUrl}`);
  console.log(`📚 Swagger API docs available at ${baseUrl}/api`);
  console.log(
    `📊 Referral tracking: User onboarding with/without referral codes will be logged`,
  );

  if (port !== preferredPort) {
    console.log(
      `⚠️  Port ${preferredPort} was busy, using port ${port} instead`,
    );
  }
}

bootstrap().catch((error) => {
  console.error("❌ Failed to start application:", error);
  process.exit(1);
});
