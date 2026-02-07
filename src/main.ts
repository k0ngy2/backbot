import { NestFactory } from "@nestjs/core";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { URLS } from "./config/urls.config";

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

  await app.listen(3000);
  console.log(`Bot service running on ${URLS.APP.API_BASE_URL}`);
  console.log(`Swagger API docs available at ${URLS.APP.API_DOCS}`);
}

bootstrap();
