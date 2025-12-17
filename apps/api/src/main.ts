import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import xss from 'xss-clean';
import mongoSanitize from 'express-mongo-sanitize';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  // simple request logger to help debug 500s
  app.use((req: any, _res: any, next: any) => {
    try {
      const msg = `[REQ] ${new Date().toISOString()} ${req.method} ${req.originalUrl || req.url}\n`;
      console.log(msg.trim());
      try {
        const p = path.join(__dirname, '../../var/debug.log');
        fs.appendFileSync(p, msg);
      } catch (e) {
        // ignore file write errors
      }
    } catch (e) {
      console.warn('req logger failed', e?.message || e);
    }
    next();
  });
  app.use(helmet());
  app.use(xss());
  app.use(mongoSanitize());
  app.use(
    rateLimit({
      windowMs: (process.env.RATE_LIMIT_WINDOW_MIN ? Number(process.env.RATE_LIMIT_WINDOW_MIN) : 15) * 60 * 1000,
      max: process.env.RATE_LIMIT_MAX ? Number(process.env.RATE_LIMIT_MAX) : 200
    })
  );
  // Add a raw Express route to verify the HTTP server is reachable outside Nest handlers
  try {
    const server = app.getHttpAdapter().getInstance();
    server.get('/raw-ping', (req: any, res: any) => {
      console.log('[raw-ping] received');
      res.json({ ok: true });
    });
  } catch (e) {
    console.warn('Could not register raw express route', e?.message || e);
  }
  // Register an express error handler to log any uncaught errors
  try {
    const server = app.getHttpAdapter().getInstance();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    server.use((err: any, req: any, res: any, next: any) => {
      try {
        const out = '[ExpressErrorHandler] ' + (err && err.stack ? err.stack : String(err)) + '\n';
        console.error(out);
        try {
          const p = path.join(__dirname, '../../var/debug.log');
          fs.appendFileSync(p, '[ERROR] ' + new Date().toISOString() + ' ' + out);
        } catch (e) {}
      } catch (e) {
        console.error('[ExpressErrorHandler] logging failed', e);
      }
      next(err);
    });
  } catch (e) {
    // ignore if adapter not available
  }
  const port = process.env.PORT ? Number(process.env.PORT) : 3333;
  // bind to 0.0.0.0 to avoid IPv6-only binding on some Windows setups
  await app.listen(port, '0.0.0.0');
  console.log('API listening on http://0.0.0.0:' + port);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
