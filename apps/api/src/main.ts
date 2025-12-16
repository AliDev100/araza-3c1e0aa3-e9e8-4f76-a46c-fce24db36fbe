import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import xss from 'xss-clean';
import mongoSanitize from 'express-mongo-sanitize';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  app.use(helmet());
  app.use(xss());
  app.use(mongoSanitize());
  app.use(
    rateLimit({
      windowMs: (process.env.RATE_LIMIT_WINDOW_MIN ? Number(process.env.RATE_LIMIT_WINDOW_MIN) : 15) * 60 * 1000,
      max: process.env.RATE_LIMIT_MAX ? Number(process.env.RATE_LIMIT_MAX) : 200
    })
  );
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3333);
  console.log('API listening on', await app.getUrl());
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
