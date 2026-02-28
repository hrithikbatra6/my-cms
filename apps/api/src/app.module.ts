import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module';
import { PagesModule } from './pages/pages.module';
import { ModulesModule } from './modules/modules.module';
import { ModulesController } from './modules/modules.controller';
import { ModulesService } from './modules/modules.service';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [PrismaModule, AuthModule, PagesModule, ModulesModule, UsersModule, RolesModule, AuditModule],
  controllers: [ModulesController],
  providers: [ModulesService],
})
export class AppModule {}