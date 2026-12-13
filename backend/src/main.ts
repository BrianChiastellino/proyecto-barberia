import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const web = resolve(import.meta.dirname, '../../frontend/dist/frontend/browser');

  if (existsSync(web)) app.useStaticAssets(web, { prefix: '/app/' });

  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.url.startsWith('/api/')) req.url = req.url.slice(4);
    next();
  });

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
