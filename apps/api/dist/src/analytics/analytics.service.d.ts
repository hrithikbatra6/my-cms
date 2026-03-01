import { PrismaService } from '../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    recordView(pageId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        pageId: string;
        userId: string;
    } | null>;
    getTopPages(limit?: number, days?: number): Promise<{
        pageId: string;
        views: number;
        page: {
            id: string;
            title: string;
            slug: string;
            status: import("@prisma/client").$Enums.PageStatus;
        } | null;
    }[]>;
    getViewsOverTime(days?: number): Promise<{
        date: string;
        count: number;
    }[]>;
    getMostActiveUsers(limit?: number, days?: number): Promise<{
        userId: string;
        views: number;
        user: {
            id: string;
            name: string;
            roles: ({
                role: {
                    id: string;
                    createdAt: Date;
                    name: string;
                };
            } & {
                userId: string;
                roleId: string;
            })[];
            email: string;
        } | null;
    }[]>;
    getSummaryStats(): Promise<{
        totalPages: number;
        publishedPages: number;
        draftPages: number;
        totalModules: number;
        totalUsers: number;
        totalViewsAllTime: number;
        viewsLast30Days: number;
        viewsLast7Days: number;
        pagesCreatedLast30Days: number;
    }>;
    getContentGrowth(days?: number): Promise<{
        pages: number;
        modules: number;
        date: string;
    }[]>;
}
