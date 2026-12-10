import 'dotenv/config';
import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap.js';
import { loadEnv } from './config/env.js';

async function main() {
  const env = loadEnv();
  const app = configureApp(
    await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false }),
    env,
  );
  await app.listen(env.PORT);
  Logger.log(`API listening on http://localhost:${env.PORT}/api/v1`, 'Bootstrap');
}

void main();
