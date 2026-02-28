/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ModulesService {
  constructor(private prisma: PrismaService) {}

  async updateModule(moduleId: string, config: any) {
    return this.prisma.pageModule.update({
      where: { id: moduleId },
      data: { config }
    })
  }
}