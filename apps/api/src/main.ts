import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap.js';
import { loadEnv } from './config/env.js';

async function main() {
  const env = loadEnv();
  const app = configureApp(await NestFactory.create(AppModule), env);
  await app.listen(env.PORT);
  Logger.log(`API listening on http://localhost:${env.PORT}/api/v1`, 'Bootstrap');
}

void main();
