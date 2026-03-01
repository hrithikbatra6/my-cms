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
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("./auth/roles/roles.guard");
const roles_decorator_1 = require("./auth/roles.decorator");
const email_service_1 = require("./email/email.service");
let AppController = class AppController {
    emailService;
    constructor(emailService) {
        this.emailService = emailService;
    }
    health() {
        return { status: 'ok' };
    }
    async testEmail() {
        const connected = await this.emailService.verifyConnection();
        if (!connected) {
            return { success: false, error: 'SMTP connection failed — check your .env config' };
        }
        const sent = await this.emailService.sendEmail(process.env.SMTP_USER, 'CMS Email Test', '<h1>It works!</h1><p>SMTP email infrastructure is ready.</p>');
        return { success: sent };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
__decorate([
    (0, common_1.Post)('test-email'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppController.prototype, "testEmail", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [email_service_1.EmailService])
], AppController);
//# sourceMappingURL=app.controller.js.map