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
exports.PagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PagesService = class PagesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPageBySlug(slug, userRoles) {
        const page = await this.prisma.page.findUnique({
            where: { slug },
            include: {
                roles: { include: { role: true } },
                modules: {
                    orderBy: { position: "asc" },
                    include: { roles: { include: { role: true } } },
                },
            },
        });
        if (!page)
            throw new common_1.NotFoundException(`Page "${slug}" not found`);
        const pageRoleNames = page.roles.map((pr) => pr.role.name);
        const isAdmin = userRoles.includes("admin");
        if (pageRoleNames.length > 0 && !isAdmin) {
            const hasAccess = pageRoleNames.some((role) => userRoles.includes(role));
            if (!hasAccess)
                throw new common_1.ForbiddenException("You do not have access to this page");
        }
        const allowedModules = page.modules.filter((module) => {
            if (isAdmin)
                return true;
            const moduleRoleNames = module.roles.map((mr) => mr.role.name);
            if (moduleRoleNames.length === 0)
                return true;
            return moduleRoleNames.some((role) => userRoles.includes(role));
        });
        const breadcrumbs = await this.buildBreadcrumbs(page.id);
        return {
            id: page.id,
            title: page.title,
            slug: page.slug,
            status: page.status,
            parentId: page.parentId,
            breadcrumbs,
            modules: allowedModules.map((m) => ({
                id: m.id,
                moduleType: m.moduleType,
                position: m.position,
                config: m.config,
            })),
        };
    }
    async buildBreadcrumbs(pageId) {
        const crumbs = [];
        let currentId = pageId;
        while (currentId) {
            const page = await this.prisma.page.findUnique({
                where: { id: currentId },
                select: { id: true, title: true, slug: true, parentId: true },
            });
            if (!page)
                break;
            crumbs.unshift({ title: page.title, slug: page.slug });
            currentId = page.parentId;
        }
        return crumbs;
    }
    async getPageTree(userRoles, currentSlug) {
        const isAdmin = userRoles.includes("admin");
        const pages = await this.prisma.page.findMany({
            where: isAdmin ? {} : { status: "PUBLISHED" },
            include: {
                roles: { include: { role: true } },
            },
            orderBy: { position: "asc" },
        });
        const accessiblePages = pages.filter((page) => {
            if (isAdmin)
                return true;
            const pageRoleNames = page.roles.map((pr) => pr.role.name);
            if (pageRoleNames.length === 0)
                return true;
            return pageRoleNames.some((role) => userRoles.includes(role));
        });
        const ancestorIds = new Set();
        if (currentSlug) {
            const currentPage = accessiblePages.find((p) => p.slug === currentSlug);
            if (currentPage) {
                let parentId = currentPage.parentId;
                while (parentId) {
                    ancestorIds.add(parentId);
                    const parent = accessiblePages.find((p) => p.id === parentId);
                    parentId = parent?.parentId ?? null;
                }
            }
        }
        return this.buildTree(accessiblePages, null, currentSlug, ancestorIds);
    }
    buildTree(pages, parentId, currentSlug, ancestorIds) {
        return pages
            .filter((page) => page.parentId === parentId)
            .map((page) => ({
            id: page.id,
            title: page.title,
            slug: page.slug,
            position: page.position,
            status: page.status,
            isActive: page.slug === currentSlug,
            isAncestor: ancestorIds?.has(page.id) ?? false,
            children: this.buildTree(pages, page.id, currentSlug, ancestorIds),
        }));
    }
    async addModule(pageId, moduleType, config, position) {
        await this.prisma.pageModule.updateMany({
            where: { pageId, position: { gte: position } },
            data: { position: { increment: 1 } },
        });
        return this.prisma.pageModule.create({
            data: { pageId, moduleType, config, position },
        });
    }
    async updateModule(moduleId, config) {
        return this.prisma.pageModule.update({
            where: { id: moduleId },
            data: { config },
        });
    }
    async reorderModule(pageId, moduleId, direction) {
        const modules = await this.prisma.pageModule.findMany({
            where: { pageId },
            orderBy: { position: 'asc' }
        });
        const currentIndex = modules.findIndex(m => m.id === moduleId);
        if (currentIndex === -1)
            return;
        const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (swapIndex < 0 || swapIndex >= modules.length)
            return;
        const current = modules[currentIndex];
        const swap = modules[swapIndex];
        await this.prisma.$transaction([
            this.prisma.pageModule.update({
                where: { id: current.id },
                data: { position: swap.position }
            }),
            this.prisma.pageModule.update({
                where: { id: swap.id },
                data: { position: current.position }
            })
        ]);
    }
};
exports.PagesService = PagesService;
exports.PagesService = PagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PagesService);
//# sourceMappingURL=pages.service.js.map