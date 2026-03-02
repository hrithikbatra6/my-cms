import { Module } from '@nestjs/common'
import { HelpdeskController } from './helpdesk.controller'
import { HelpdeskService } from './helpdesk.service'
import { PrismaModule } from '../prisma/prisma.module'
import { EmailModule } from '../email/email.module'

@Module({
  imports: [PrismaModule, EmailModule],
  controllers: [HelpdeskController],
  providers: [HelpdeskService],
})
export class HelpdeskModule {}