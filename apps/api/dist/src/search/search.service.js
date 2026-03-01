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
exports.SearchService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SearchService = class SearchService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async search(query, userRoles) {
        if (!query || query.trim().length < 2)
            return [];
        const isAdmin = userRoles.includes('admin');
        const term = query.trim().toLowerCase();
        const pages = await this.prisma.page.findMany({
            where: { status: 'PUBLISHED' },
            include: {
                roles: { include: { role: true } },
                modules: {
                    orderBy: { position: 'asc' },
                    select: { id: true, moduleType: true, config: true }
                }
            }
        });
        const results = [];
        for (const page of pages) {
            const pageRoleNames = page.roles.map(pr => pr.role.name);
            if (pageRoleNames.length > 0 && !isAdmin) {
                const hasAccess = pageRoleNames.some(r => userRoles.includes(r));
                if (!hasAccess)
                    continue;
            }
            const score = this.scoreMatch(page, term);
            if (score === 0)
                continue;
            const excerpt = this.extractExcerpt(page.modules, term);
            results.push({
                pageId: page.id,
                title: page.title,
                slug: page.slug,
                excerpt,
                score,
            });
        }
        return results
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
    }
    scoreMatch(page, term) {
        let score = 0;
        const title = page.title.toLowerCase();
        if (title === term)
            score += 100;
        else if (title.startsWith(term))
            score += 60;
        else if (title.includes(term))
            score += 30;
        const slug = page.slug.toLowerCase();
        if (slug.includes(term))
            score += 20;
        for (const module of page.modules) {
            const content = this.extractModuleText(module);
            if (content.toLowerCase().includes(term)) {
                score += 10;
                break;
            }
        }
        return score;
    }
    extractModuleText(module) {
        if (!module.config)
            return '';
        if (module.moduleType === 'RichText' && module.config.content) {
            return module.config.content;
        }
        return Object.values(module.config)
            .filter(v => typeof v === 'string')
            .join(' ');
    }
    extractExcerpt(modules, term) {
        for (const module of modules) {
            const text = this.extractModuleText(module);
            if (!text)
                continue;
            const lowerText = text.toLowerCase();
            const idx = lowerText.indexOf(term);
            if (idx !== -1) {
                const start = Math.max(0, idx - 40);
                const end = Math.min(text.length, idx + term.length + 60);
                const excerpt = text.slice(start, end);
                return (start > 0 ? '...' : '') + excerpt + (end < text.length ? '...' : '');
            }
        }
        return '';
    }
};
exports.SearchService = SearchService;
exports.SearchService = SearchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SearchService);
//# sourceMappingURL=search.service.js.map