import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3333);
  console.log('API listening on', await app.getUrl());
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
