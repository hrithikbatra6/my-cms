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
exports.ModulesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ModulesService = class ModulesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async updateModule(moduleId, config) {
        return this.prisma.pageModule.update({
            where: { id: moduleId },
            data: { config }
        });
    }
    async deleteModule(moduleId) {
        return this.prisma.pageModule.delete({
            where: { id: moduleId }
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
exports.ModulesService = ModulesService;
exports.ModulesService = ModulesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ModulesService);
//# sourceMappingURL=modules.service.js.map