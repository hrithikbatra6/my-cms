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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async recordView(pageId, userId) {
        const page = await this.prisma.page.findUnique({ where: { id: pageId } });
        if (!page)
            return null;
        return this.prisma.pageView.create({
            data: { pageId, userId }
        });
    }
    async getTopPages(limit = 10, days = 30) {
        const since = new Date();
        since.setDate(since.getDate() - days);
        const views = await this.prisma.pageView.groupBy({
            by: ['pageId'],
            _count: { id: true },
            where: { createdAt: { gte: since } },
            orderBy: { _count: { id: 'desc' } },
            take: limit,
        });
        const pageIds = views.map(v => v.pageId);
        const pages = await this.prisma.page.findMany({
            where: { id: { in: pageIds } },
            select: { id: true, title: true, slug: true, status: true }
        });
        const pageMap = new Map(pages.map(p => [p.id, p]));
        return views.map(v => ({
            pageId: v.pageId,
            views: v._count.id,
            page: pageMap.get(v.pageId) || null,
        })).filter(v => v.page !== null);
    }
    async getViewsOverTime(days = 30) {
        const since = new Date();
        since.setDate(since.getDate() - days);
        const views = await this.prisma.pageView.findMany({
            where: { createdAt: { gte: since } },
            select: { createdAt: true },
            orderBy: { createdAt: 'asc' },
        });
        const dayMap = new Map();
        for (let i = days; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            dayMap.set(key, 0);
        }
        for (const view of views) {
            const key = view.createdAt.toISOString().slice(0, 10);
            dayMap.set(key, (dayMap.get(key) || 0) + 1);
        }
        return Array.from(dayMap.entries()).map(([date, count]) => ({
            date,
            count,
        }));
    }
    async getMostActiveUsers(limit = 10, days = 30) {
        const since = new Date();
        since.setDate(since.getDate() - days);
        const activity = await this.prisma.pageView.groupBy({
            by: ['userId'],
            _count: { id: true },
            where: { createdAt: { gte: since } },
            orderBy: { _count: { id: 'desc' } },
            take: limit,
        });
        const userIds = activity.map(a => a.userId);
        const users = await this.prisma.user.findMany({
            where: { id: { in: userIds } },
            select: {
                id: true, name: true, email: true,
                roles: { include: { role: true } }
            }
        });
        const userMap = new Map(users.map(u => [u.id, u]));
        return activity.map(a => ({
            userId: a.userId,
            views: a._count.id,
            user: userMap.get(a.userId) || null,
        })).filter(a => a.user !== null);
    }
    async getSummaryStats() {
        const now = new Date();
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const [totalPages, publishedPages, draftPages, totalModules, totalUsers, totalViewsAllTime, viewsLast30Days, viewsLast7Days, pagesCreatedLast30Days,] = await Promise.all([
            this.prisma.page.count(),
            this.prisma.page.count({ where: { status: 'PUBLISHED' } }),
            this.prisma.page.count({ where: { status: 'DRAFT' } }),
            this.prisma.pageModule.count(),
            this.prisma.user.count(),
            this.prisma.pageView.count(),
            this.prisma.pageView.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
            this.prisma.pageView.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
            this.prisma.page.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
        ]);
        return {
            totalPages,
            publishedPages,
            draftPages,
            totalModules,
            totalUsers,
            totalViewsAllTime,
            viewsLast30Days,
            viewsLast7Days,
            pagesCreatedLast30Days,
        };
    }
    async getContentGrowth(days = 30) {
        const since = new Date();
        since.setDate(since.getDate() - days);
        const [pages, modules] = await Promise.all([
            this.prisma.page.findMany({
                where: { createdAt: { gte: since } },
                select: { createdAt: true },
                orderBy: { createdAt: 'asc' },
            }),
            this.prisma.pageModule.findMany({
                where: { createdAt: { gte: since } },
                select: { createdAt: true },
                orderBy: { createdAt: 'asc' },
            }),
        ]);
        const dayMap = new Map();
        for (let i = days; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            dayMap.set(key, { pages: 0, modules: 0 });
        }
        for (const p of pages) {
            const key = p.createdAt.toISOString().slice(0, 10);
            const existing = dayMap.get(key) || { pages: 0, modules: 0 };
            dayMap.set(key, { ...existing, pages: existing.pages + 1 });
        }
        for (const m of modules) {
            const key = m.createdAt.toISOString().slice(0, 10);
            const existing = dayMap.get(key) || { pages: 0, modules: 0 };
            dayMap.set(key, { ...existing, modules: existing.modules + 1 });
        }
        return Array.from(dayMap.entries()).map(([date, counts]) => ({
            date,
            ...counts,
        }));
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map