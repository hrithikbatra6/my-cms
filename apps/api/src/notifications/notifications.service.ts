import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  create(data: {
    title: string
    message: string
    type: string
    link?: string
    roleIds: string[]
    createdBy: string
  }) {
    return this.prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type,
        link: data.link,
        roleIds: data.roleIds,
        createdBy: data.createdBy,
      },
      include: {
        creator: { select: { id: true, name: true } }
      }
    })
  }

  async findForUser(userId: string, userRoles: string[]) {
    // Fetch notifications targeted at user's roles or broadcast to all (empty roleIds)
    const all = await this.prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        creator: { select: { id: true, name: true } },
        reads: { where: { userId } }
      }
    })

    // Filter to notifications this user should see
    const visible = all.filter(n => {
      if (n.roleIds.length === 0) return true // broadcast
      return n.roleIds.some(rid => {
        // roleIds stores role name strings for simplicity
        return userRoles.includes(rid)
      })
    })

    return visible.map(n => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: n.type,
      link: n.link,
      createdAt: n.createdAt,
      creator: n.creator,
      isRead: n.reads.length > 0,
    }))
  }

  async getUnreadCount(userId: string, userRoles: string[]) {
    const notifications = await this.findForUser(userId, userRoles)
    return { count: notifications.filter(n => !n.isRead).length }
  }

  markRead(notificationId: string, userId: string) {
    // upsert so calling markRead twice doesn't throw
    return this.prisma.notificationRead.upsert({
      where: {
        notificationId_userId: { notificationId, userId }
      },
      create: { notificationId, userId },
      update: { readAt: new Date() },
    })
  }

  async markAllRead(userId: string, userRoles: string[]) {
    const notifications = await this.findForUser(userId, userRoles)
    const unread = notifications.filter(n => !n.isRead)

    await this.prisma.notificationRead.createMany({
      data: unread.map(n => ({ notificationId: n.id, userId })),
      skipDuplicates: true,
    })

    return { marked: unread.length }
  }

  async deleteNotification(notificationId: string) {
    const n = await this.prisma.notification.findUnique({
      where: { id: notificationId }
    })
    if (!n) throw new NotFoundException('Notification not found')
    return this.prisma.notification.delete({ where: { id: notificationId } })
  }

  findAll() {
    return this.prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { id: true, name: true } },
        _count: { select: { reads: true } }
      }
    })
  }
}