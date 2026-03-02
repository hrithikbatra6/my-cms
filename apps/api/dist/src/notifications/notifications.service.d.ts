import { PrismaService } from '../prisma/prisma.service';
export declare class NotificationsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        title: string;
        message: string;
        type: string;
        link?: string;
        roleIds: string[];
        createdBy: string;
    }): import("@prisma/client").Prisma.Prisma__NotificationClient<{
        creator: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        title: string;
        createdBy: string;
        roleIds: string[];
        type: string;
        message: string;
        link: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findForUser(userId: string, userRoles: string[]): Promise<{
        id: string;
        title: string;
        message: string;
        type: string;
        link: string | null;
        createdAt: Date;
        creator: {
            id: string;
            name: string;
        };
        isRead: boolean;
    }[]>;
    getUnreadCount(userId: string, userRoles: string[]): Promise<{
        count: number;
    }>;
    markRead(notificationId: string, userId: string): import("@prisma/client").Prisma.Prisma__NotificationReadClient<{
        id: string;
        userId: string;
        notificationId: string;
        readAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    markAllRead(userId: string, userRoles: string[]): Promise<{
        marked: number;
    }>;
    deleteNotification(notificationId: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        createdBy: string;
        roleIds: string[];
        type: string;
        message: string;
        link: string | null;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        _count: {
            reads: number;
        };
        creator: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        title: string;
        createdBy: string;
        roleIds: string[];
        type: string;
        message: string;
        link: string | null;
    })[]>;
}
