/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { AuditService } from '../audit/audit.service'

@Injectable()
export class ModulesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async updateModule(moduleId: string, config: any, userId: string) {
    const module = await this.prisma.pageModule.update({
      where: { id: moduleId },
      data: { config }
    })

    await this.auditService.log({
      userId,
      action: 'MODULE_UPDATED',
      entityType: 'module',
      entityId: moduleId,
      metadata: { config },
    })

    return module
  }

  async deleteModule(moduleId: string, userId: string) {
    const module = await this.prisma.pageModule.delete({
      where: { id: moduleId }
    })

    await this.auditService.log({
      userId,
      action: 'MODULE_DELETED',
      entityType: 'module',
      entityId: moduleId,
      metadata: { moduleType: module.moduleType, pageId: module.pageId },
    })

    return module
  }
}