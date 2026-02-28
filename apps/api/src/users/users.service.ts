import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import * as bcrypt from 'bcrypt'
import { AuditService } from 'src/audit/audit.service'

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        roles: {
          include: { role: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    })
  }

    async createUser(data: {
    email: string
    name: string
    password: string
    roleIds: string[]
    actorId: string
    }) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } })
    if (existing) throw new ConflictException('A user with this email already exists')

    const hashedPassword = await bcrypt.hash(data.password, 10)

    const user = await this.prisma.user.create({
        data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
        roles: { create: data.roleIds.map(roleId => ({ roleId })) }
        },
        select: {
        id: true, email: true, name: true, createdAt: true,
        roles: { include: { role: true } }
        }
    })

    await this.auditService.log({
        userId: data.actorId,
        action: 'USER_CREATED',
        entityType: 'user',
        entityId: user.id,
        metadata: { email: user.email, name: user.name },
    })

    return user
    }

    async updateUserRoles(userId: string, roleIds: string[], actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new NotFoundException('User not found')

    await this.prisma.$transaction([
        this.prisma.userRole.deleteMany({ where: { userId } }),
        this.prisma.userRole.createMany({ data: roleIds.map(roleId => ({ userId, roleId })) })
    ])

    await this.auditService.log({
        userId: actorId,
        action: 'USER_ROLES_UPDATED',
        entityType: 'user',
        entityId: userId,
        metadata: { roleIds },
    })

    return this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, name: true, roles: { include: { role: true } } }
    })
    }

    async deleteUser(userId: string, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new NotFoundException('User not found')

    await this.prisma.user.delete({ where: { id: userId } })

    await this.auditService.log({
        userId: actorId,
        action: 'USER_DELETED',
        entityType: 'user',
        entityId: userId,
        metadata: { email: user.email },
    })
    }
}