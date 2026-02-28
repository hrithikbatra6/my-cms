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

  async deleteModule(moduleId: string) {
    return this.prisma.pageModule.delete({
      where: { id: moduleId }
    })
  }

  async reorderModule(pageId: string, moduleId: string, direction: 'up' | 'down') {
    // Get all modules for this page ordered by position
    const modules = await this.prisma.pageModule.findMany({
      where: { pageId },
      orderBy: { position: 'asc' }
    })

    const currentIndex = modules.findIndex(m => m.id === moduleId)
    if (currentIndex === -1) return

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1

    // Guard against out of bounds
    if (swapIndex < 0 || swapIndex >= modules.length) return

    const current = modules[currentIndex]
    const swap = modules[swapIndex]

    // Swap positions in a transaction — both updates succeed or neither does
    await this.prisma.$transaction([
      this.prisma.pageModule.update({
        where: { id: current.id },
        data: { position: swap.position }
      }),
      this.prisma.pageModule.update({
        where: { id: swap.id },
        data: { position: current.position }
      })
    ])
  }
}