import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module';
import { PagesModule } from './pages/pages.module';
import { ModulesController } from './modules/modules.controller';
import { ModulesService } from './modules/modules.service';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';

@Module({
  imports: [PrismaModule, AuthModule, PagesModule, UsersModule, RolesModule],
  controllers: [ModulesController],
  providers: [ModulesService],
})
export class AppModule {}