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
  ],
})
export class AppModule {}