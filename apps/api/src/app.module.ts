/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module';
import { PagesModule } from './pages/pages.module';

@Module({
  imports: [PrismaModule, AuthModule, PagesModule],
})
export class AppModule {}