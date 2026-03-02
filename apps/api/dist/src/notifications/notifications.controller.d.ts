import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    findForUser(req: any): Promise<{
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
    getUnreadCount(req: any): Promise<{
        count: number;
    }>;
    markRead(id: string, req: any): import("@prisma/client").Prisma.Prisma__NotificationReadClient<{
        id: string;
        userId: string;
        notificationId: string;
        readAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    markAllRead(req: any): Promise<{
        marked: number;
    }>;
    create(body: any, req: any): import("@prisma/client").Prisma.Prisma__NotificationClient<{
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
    delete(id: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        createdBy: string;
        roleIds: string[];
        type: string;
        message: string;
        link: string | null;
    }>;
}
