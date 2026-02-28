import { Injectable, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { users: true, pageRoles: true }
        }
      }
    })
  }

  async createRole(name: string) {
    const existing = await this.prisma.role.findUnique({ where: { name } })
    if (existing) throw new ConflictException(`Role "${name}" already exists`)

    return this.prisma.role.create({ data: { name } })
  }
}