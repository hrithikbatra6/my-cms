"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationsService = class NotificationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(data) {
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
        });
    }
    async findForUser(userId, userRoles) {
        const all = await this.prisma.notification.findMany({
            orderBy: { createdAt: 'desc' },
            take: 50,
            include: {
                creator: { select: { id: true, name: true } },
                reads: { where: { userId } }
            }
        });
        const visible = all.filter(n => {
            if (n.roleIds.length === 0)
                return true;
            return n.roleIds.some(rid => {
                return userRoles.includes(rid);
            });
        });
        return visible.map(n => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            link: n.link,
            createdAt: n.createdAt,
            creator: n.creator,
            isRead: n.reads.length > 0,
        }));
    }
    async getUnreadCount(userId, userRoles) {
        const notifications = await this.findForUser(userId, userRoles);
        return { count: notifications.filter(n => !n.isRead).length };
    }
    markRead(notificationId, userId) {
        return this.prisma.notificationRead.upsert({
            where: {
                notificationId_userId: { notificationId, userId }
            },
            create: { notificationId, userId },
            update: { readAt: new Date() },
        });
    }
    async markAllRead(userId, userRoles) {
        const notifications = await this.findForUser(userId, userRoles);
        const unread = notifications.filter(n => !n.isRead);
        await this.prisma.notificationRead.createMany({
            data: unread.map(n => ({ notificationId: n.id, userId })),
            skipDuplicates: true,
        });
        return { marked: unread.length };
    }
    async deleteNotification(notificationId) {
        const n = await this.prisma.notification.findUnique({
            where: { id: notificationId }
        });
        if (!n)
            throw new common_1.NotFoundException('Notification not found');
        return this.prisma.notification.delete({ where: { id: notificationId } });
    }
    findAll() {
        return this.prisma.notification.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                creator: { select: { id: true, name: true } },
                _count: { select: { reads: true } }
            }
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map