import { Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { DebugController } from './debug.controller';

import { User } from './entities/user.entity';
import { Organization } from './entities/organization.entity';
import { Task } from './entities/task.entity';
import { AuditLog } from './entities/audit-log.entity';
import { RefreshToken } from './entities/refresh-token.entity';

// ⬇️ Guards from shared auth library
import { RolesGuard, PermissionsGuard, JwtAuthGuard } from '@secure-rbac/auth';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const dbUrl = process.env.DATABASE_URL;

        if (dbUrl) {
          // PostgreSQL (production)
          return {
            type: 'postgres',
            url: dbUrl,
            entities: [User, Organization, Task, AuditLog, RefreshToken],
            synchronize: false,
            logging: false,
            ssl: process.env.PGSSL === 'true',
          };
        }

        // SQLite (local/dev)
        return {
          type: 'sqlite',
          database: process.env.SQLITE_DB || 'apps/api/var/db.sqlite',
          entities: [User, Organization, Task, AuditLog, RefreshToken],
          synchronize: true,
          logging: false,
        };
      },
    }),
    AuthModule,
    UsersModule,
    TasksModule,
    AuditModule,
  ],

  providers: [
    // ✅ JwtAuthGuard with proper Reflector injection
    {
      provide: APP_GUARD,
      useFactory: (reflector: Reflector) => new JwtAuthGuard(reflector),
      inject: [Reflector],
    },
    // ✅ RolesGuard with proper Reflector injection
    {
      provide: APP_GUARD,
      useFactory: (reflector: Reflector) => new RolesGuard(reflector),
      inject: [Reflector],
    },
    // ✅ PermissionsGuard with proper Reflector injection
    {
      provide: APP_GUARD,
      useFactory: (reflector: Reflector) => new PermissionsGuard(reflector),
      inject: [Reflector],
    },
  ],

  controllers: [DebugController],
})
export class AppModule {}
