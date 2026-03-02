import { Module } from '@nestjs/common'
import { ServeStaticModule } from '@nestjs/serve-static'
import { join } from 'path'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { PagesModule } from './pages/pages.module'
import { ModulesModule } from './modules/modules.module'
import { UsersModule } from './users/users.module'
import { RolesModule } from './roles/roles.module'
import { AuditModule } from './audit/audit.module'
import { SearchModule } from './search/search.module'
import { MediaModule } from './media/media.module'
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { EmailModule } from './email/email.module';
import { AppController } from './app.controller'
import { HelpdeskModule } from './helpdesk/helpdesk.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    AuthModule,
    PagesModule,
    ModulesModule,
    UsersModule,
    RolesModule,
    AuditModule,
    SearchModule,
    MediaModule,
    NotificationsModule,
    AnalyticsModule,
    EmailModule,
    HelpdeskModule,
  ],
  controllers: [AppController],
})
export class AppModule {}