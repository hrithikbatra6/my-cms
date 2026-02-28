/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Controller, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { ModulesService } from './modules.service'

@Controller('modules')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ModulesController {
  constructor(private modulesService: ModulesService) {}

  @Patch(':id')
  @Roles('admin')
  updateModule(@Param('id') id: string, @Body() body: any) {
    return this.modulesService.updateModule(id, body.config)
  }

  @Delete(':id')
  @Roles('admin')
  deleteModule(@Param('id') id: string) {
    return this.modulesService.deleteModule(id)
  }
}