import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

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
  }) {
    // Check email not already taken
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email }
    })
    if (existing) {
      throw new ConflictException('A user with this email already exists')
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)

    return this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
        roles: {
          create: data.roleIds.map(roleId => ({ roleId }))
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        roles: { include: { role: true } }
      }
    })
  }

  async updateUserRoles(userId: string, roleIds: string[]) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    })
    if (!user) throw new NotFoundException('User not found')

    // Replace all role assignments atomically
    await this.prisma.$transaction([
      // Delete all existing role assignments
      this.prisma.userRole.deleteMany({ where: { userId } }),
      // Create new ones
      this.prisma.userRole.createMany({
        data: roleIds.map(roleId => ({ userId, roleId }))
      })
    ])

    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        roles: { include: { role: true } }
      }
    })
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    })
    if (!user) throw new NotFoundException('User not found')

    return this.prisma.user.delete({ where: { id: userId } })
  }
}