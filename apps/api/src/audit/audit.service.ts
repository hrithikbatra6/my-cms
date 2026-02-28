import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export type AuditAction =
  | 'PAGE_CREATED'
  | 'PAGE_UPDATED'
  | 'PAGE_DELETED'
  | 'PAGE_ROLES_UPDATED'
  | 'MODULE_CREATED'
  | 'MODULE_UPDATED'
  | 'MODULE_DELETED'
  | 'MODULE_REORDERED'
  | 'USER_CREATED'
  | 'USER_DELETED'
  | 'USER_ROLES_UPDATED'
  | 'ROLE_CREATED'

export interface LogEntryData {
  userId: string
  action: AuditAction
  entityType: 'page' | 'module' | 'user' | 'role'
  entityId: string
  metadata?: Record<string, any>
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: LogEntryData) {
    return this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        metadata: data.metadata || {},
      }
    })
  }

  async findAll(filters?: {
    action?: string
    userId?: string
    entityType?: string
    limit?: number
  }) {
    const where: any = {}
    if (filters?.action) where.action = filters.action
    if (filters?.userId) where.userId = filters.userId
    if (filters?.entityType) where.entityType = filters.entityType

    return this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters?.limit || 100,
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    })
  }

  async findByEntity(entityType: string, entityId: string) {
    return this.prisma.auditLog.findMany({
      where: { entityType, entityId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    })
  }
}