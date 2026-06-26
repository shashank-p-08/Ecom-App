import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Log incoming requests
  app.use((req: any, res: any, next: any) => {
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`,
    );
    next();
  });

  // Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle("E-Commerce API")
    .setDescription("E-Commerce API built with NestJS")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  // Global prefix
  app.setGlobalPrefix("api");

  const port = process.env.PORT || 5000;
  await app.listen(port, "0.0.0.0"); // Listen on all network interfaces

  // Get network interfaces
  const { networkInterfaces } = require("os");
  const nets = networkInterfaces();
  const results = Object.create(null);
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        if (!results[name]) {
          results[name] = [];
        }
        results[name].push(net.address);
      }
    }
  }

  console.log(`🚀 Application is running on: http://localhost:${port}/api`);
  for (const name of Object.keys(results)) {
    console.log(`🌐 Network (${name}): http://${results[name][0]}:${port}/api`);
  }
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
}
bootstrap();
