import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const web = resolve(import.meta.dirname, '../../frontend/dist/frontend/browser');
    if (existsSync(web))
        app.useStaticAssets(web, { prefix: '/app/' });
    app.use((req, _res, next) => {
        if (req.url.startsWith('/api/'))
            req.url = req.url.slice(4);
        next();
    });
    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
//# sourceMappingURL=main.js.map