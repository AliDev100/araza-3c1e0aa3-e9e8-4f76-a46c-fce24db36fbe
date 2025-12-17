import { Controller, Get } from '@nestjs/common';
import * as fs from 'fs';
import { Public } from '@secure-rbac/auth';

@Public()
@Controller('debug')
export class DebugController {
  @Get('ping')
  ping() {
    try {
      console.log('[DebugController] ping called');
      return { ok: true, now: new Date().toISOString() };
    } catch (err) {
      console.error('[DebugController] ping error', err);
      return { ok: false, error: String(err) };
    }
  }

  @Get('info')
  info() {
    try {
      console.log('[DebugController] info called');
      const dbPath = process.env.SQLITE_DB || 'apps/api/var/db.sqlite';
      let dbExists = false;
      try {
        dbExists = fs.existsSync(dbPath as string);
      } catch (e) {
        dbExists = false;
      }
      return {
        env: process.env.NODE_ENV || 'development',
        jwtSecretSet: !!process.env.JWT_SECRET,
        dbPath,
        dbExists,
      };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }
}
