import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { TimingInterceptor } from './common/interceptors/timing.interceptor';
import { TrimPipe } from './common/pipes/trim.pipe';
import { RolesGuard } from './common/guards/roles.guard';
import { Reflector } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ exposedHeaders: ['X-Response-Time'] }); // frontend (HTML) backend ko call kar sake

  // ---- Request pipeline (global) ----
  // Middleware  -> AppModule.configure() mein (LoggerMiddleware)
  app.useGlobalGuards(new RolesGuard(app.get(Reflector)));                 // 2) Guard
  app.useGlobalInterceptors(new TimingInterceptor(), new ResponseInterceptor()); // 3) Interceptors
  app.useGlobalPipes(                                                       // 4) Pipes
    new TrimPipe(),
    new ValidationPipe({
      whitelist: true,            // DTO mein jo field nahi, hata do
      forbidNonWhitelisted: true, // unknown field aaye to error
      transform: true,            // body ko DTO class mein convert karo
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());                          // 5) Exception filter

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Backend running on http://localhost:${port}`);
}
bootstrap();
