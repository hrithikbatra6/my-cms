import { Controller, Post, Get, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from './auth/roles/roles.guard'
import { Roles } from './auth/roles.decorator'
import { EmailService } from './email/email.service'

@Controller()
export class AppController {
  constructor(private emailService: EmailService) {}

  @Get('health')
  health() {
    return { status: 'ok' }
  }

  @Post('test-email')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async testEmail() {
    const connected = await this.emailService.verifyConnection()
    if (!connected) {
      return { success: false, error: 'SMTP connection failed — check your .env config' }
    }

    const sent = await this.emailService.sendEmail(
      process.env.SMTP_USER!,
      'CMS Email Test',
      '<h1>It works!</h1><p>SMTP email infrastructure is ready.</p>',
    )

    return { success: sent }
  }
}