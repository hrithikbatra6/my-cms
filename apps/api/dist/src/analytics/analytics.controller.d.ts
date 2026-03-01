import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private analyticsService;
    constructor(analyticsService: AnalyticsService);
    recordView(body: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        pageId: string;
        userId: string;
    } | null>;
    getTopPages(limit?: string, days?: string): Promise<{
        pageId: string;
        views: number;
        page: {
            id: string;
            title: string;
            slug: string;
            status: import("@prisma/client").$Enums.PageStatus;
        } | null;
    }[]>;
    getViewsOverTime(days?: string): Promise<{
        date: string;
        count: number;
    }[]>;
    getMostActiveUsers(limit?: string, days?: string): Promise<{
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
    getContentGrowth(days?: string): Promise<{
        pages: number;
        modules: number;
        date: string;
    }[]>;
}
