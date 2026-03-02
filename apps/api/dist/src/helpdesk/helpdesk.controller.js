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
exports.HelpdeskController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("../auth/roles/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const helpdesk_service_1 = require("./helpdesk.service");
let HelpdeskController = class HelpdeskController {
    helpdeskService;
    constructor(helpdeskService) {
        this.helpdeskService = helpdeskService;
    }
    getTypes() {
        return this.helpdeskService.getTicketTypes();
    }
    createType(body) {
        return this.helpdeskService.createTicketType(body.name);
    }
    deleteType(id) {
        return this.helpdeskService.deleteTicketType(id);
    }
    getDepartments() {
        return this.helpdeskService.getTicketDepartments();
    }
    createDepartment(body) {
        return this.helpdeskService.createTicketDepartment(body.name);
    }
    deleteDepartment(id) {
        return this.helpdeskService.deleteTicketDepartment(id);
    }
    getITStaff() {
        return this.helpdeskService.getITStaff();
    }
    findAll(req, query) {
        return this.helpdeskService.findAll(req.user.roles, {
            status: query.status,
            typeId: query.typeId,
            departmentId: query.departmentId,
            assignedToId: query.assignedToId,
            priority: query.priority,
            page: query.page ? parseInt(query.page) : 1,
        });
    }
    search(req, q, page) {
        return this.helpdeskService.search(q || '', req.user.roles, {
            page: page ? parseInt(page) : 1,
        });
    }
    findOne(id, req) {
        return this.helpdeskService.findOne(id, req.user.roles);
    }
    createTicket(body, req) {
        return this.helpdeskService.createTicket({
            typeId: body.typeId,
            departmentId: body.departmentId,
            serviceLocation: body.serviceLocation,
            additionalUserIds: body.additionalUserIds || [],
            priority: body.priority,
            computerName: body.computerName,
            message: body.message,
            privateMessage: body.privateMessage,
        }, req.user.id);
    }
    updateTicket(id, body, req) {
        return this.helpdeskService.updateTicket(id, body, req.user.roles);
    }
    assignTicket(id, body, req) {
        return this.helpdeskService.assignTicket(id, body.assignedToId, req.user.roles);
    }
    acceptAs(id, body, req) {
        return this.helpdeskService.acceptAs(id, body.acceptType, req.user.id, req.user.roles);
    }
    addEvent(ticketId, body, req) {
        return this.helpdeskService.addEvent(ticketId, {
            description: body.description,
            status: body.status,
            minutes: body.minutes || 0,
            userId: body.userId || req.user.id,
        }, req.user.roles);
    }
    updateEvent(eventId, body, req) {
        return this.helpdeskService.updateEvent(eventId, body, req.user.roles);
    }
    deleteEvent(eventId, req) {
        return this.helpdeskService.deleteEvent(eventId, req.user.roles);
    }
};
exports.HelpdeskController = HelpdeskController;
__decorate([
    (0, common_1.Get)('types'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "getTypes", null);
__decorate([
    (0, common_1.Post)('types'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "createType", null);
__decorate([
    (0, common_1.Delete)('types/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "deleteType", null);
__decorate([
    (0, common_1.Get)('departments'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "getDepartments", null);
__decorate([
    (0, common_1.Post)('departments'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "createDepartment", null);
__decorate([
    (0, common_1.Delete)('departments/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "deleteDepartment", null);
__decorate([
    (0, common_1.Get)('it-staff'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "getITStaff", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('q')),
    __param(2, (0, common_1.Query)('page')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "search", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "createTicket", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "updateTicket", null);
__decorate([
    (0, common_1.Patch)(':id/assign'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "assignTicket", null);
__decorate([
    (0, common_1.Post)(':id/accept'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "acceptAs", null);
__decorate([
    (0, common_1.Post)(':id/events'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "addEvent", null);
__decorate([
    (0, common_1.Patch)('events/:eventId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "updateEvent", null);
__decorate([
    (0, common_1.Delete)('events/:eventId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], HelpdeskController.prototype, "deleteEvent", null);
exports.HelpdeskController = HelpdeskController = __decorate([
    (0, common_1.Controller)('helpdesk'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __metadata("design:paramtypes", [helpdesk_service_1.HelpdeskService])
], HelpdeskController);
//# sourceMappingURL=helpdesk.controller.js.map