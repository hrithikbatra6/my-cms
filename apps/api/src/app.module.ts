import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module';
import { PagesModule } from './pages/pages.module';
import { ModulesController } from './modules/modules.controller';
import { ModulesService } from './modules/modules.service';

@Module({
  imports: [PrismaModule, AuthModule, PagesModule],
  controllers: [ModulesController],
  providers: [ModulesService],
})
export class AppModule {}