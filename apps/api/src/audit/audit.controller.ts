import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { AuditService } from './audit.service'

@Controller('audit')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  findAll(
    @Query('action') action?: string,
    @Query('userId') userId?: string,
    @Query('entityType') entityType?: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditService.findAll({
      action,
      userId,
      entityType,
      limit: limit ? parseInt(limit) : 100,
    })
  }

  @Get('entity/:type/:id')
  findByEntity(
    @Param('type') type: string,
    @Param('id') id: string,
  ) {
    return this.auditService.findByEntity(type, id)
  }
}