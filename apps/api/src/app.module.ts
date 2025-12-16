import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { User } from './entities/user.entity';
import { Organization } from './entities/organization.entity';
import { Task } from './entities/task.entity';
import { AuditLog } from './entities/audit-log.entity';
import { RefreshToken } from './entities/refresh-token.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const dbUrl = process.env.DATABASE_URL;
        if (dbUrl) {
          // Postgres connection via DATABASE_URL
          return {
            type: 'postgres',
            url: dbUrl,
            entities: [User, Organization, Task, AuditLog, RefreshToken],
            synchronize: false,
            logging: false,
            ssl: process.env.PGSSL === 'true'
          } as any;
        }
        return {
          type: 'sqlite',
          database: process.env.SQLITE_DB || 'apps/api/var/db.sqlite',
          entities: [User, Organization, Task, AuditLog, RefreshToken],
          synchronize: true,
          logging: false
        } as any;
      }
    }),
    AuthModule,
    UsersModule,
    TasksModule,
    AuditModule
  ]
})
export class AppModule {}
