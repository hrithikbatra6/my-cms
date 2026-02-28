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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PagesController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const pages_service_1 = require("./pages.service");
const roles_guard_1 = require("../auth/roles/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let PagesController = class PagesController {
    pagesService;
    constructor(pagesService) {
        this.pagesService = pagesService;
    }
    getTree(req, slug) {
        return this.pagesService.getPageTree(req.user.roles, slug);
    }
    createPage(req, body) {
        const slug = body.slug || (0, pages_service_1.generateSlug)(body.title, body.parentSlug);
        return this.pagesService.createPage({
            title: body.title,
            slug,
            parentId: body.parentId || null,
            status: body.status || "DRAFT",
            createdBy: req.user.id,
        });
    }
    updatePage(id, body) {
        return this.pagesService.updatePage(id, {
            title: body.title,
            slug: body.slug,
            parentId: body.parentId,
            status: body.status,
        });
    }
    deletePage(id) {
        return this.pagesService.deletePage(id);
    }
    addModule(pageId, body) {
        return this.pagesService.addModule(pageId, body.moduleType, body.config, body.position);
    }
    reorderModules(pageId, body) {
        return this.pagesService.reorderModule(pageId, body.moduleId, body.direction);
    }
    getPageRoles(pageId) {
        return this.pagesService.getPageRoles(pageId);
    }
    setPageRoles(pageId, body) {
        return this.pagesService.setPageRoles(pageId, body.roleIds);
    }
    getPage(req) {
        const slug = req.url.replace("/api/pages/", "").split("?")[0];
        return this.pagesService.getPageBySlug(slug, req.user.roles);
    }
};
exports.PagesController = PagesController;
__decorate([
    (0, common_1.Get)("tree"),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)("slug")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "getTree", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "createPage", null);
__decorate([
    (0, common_1.Patch)(":id"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "updatePage", null);
__decorate([
    (0, common_1.Delete)(":id"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "deletePage", null);
__decorate([
    (0, common_1.Post)(":pageId/modules"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("pageId")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "addModule", null);
__decorate([
    (0, common_1.Patch)(":pageId/modules/reorder"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("pageId")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "reorderModules", null);
__decorate([
    (0, common_1.Get)(":pageId/roles"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("pageId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "getPageRoles", null);
__decorate([
    (0, common_1.Put)(":pageId/roles"),
    (0, roles_decorator_1.Roles)("admin"),
    __param(0, (0, common_1.Param)("pageId")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "setPageRoles", null);
__decorate([
    (0, common_1.Get)("*"),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PagesController.prototype, "getPage", null);
exports.PagesController = PagesController = __decorate([
    (0, common_1.Controller)("pages"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt"), roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [pages_service_1.PagesService])
], PagesController);
//# sourceMappingURL=pages.controller.js.map