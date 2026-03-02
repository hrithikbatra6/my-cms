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
exports.HelpdeskService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const IT_ROLES = ["admin", "it-staff", "it-manager"];
function isITStaff(roles) {
    return roles.some((r) => IT_ROLES.includes(r));
}
function formatTicketNumber(n) {
    return String(n).padStart(4, "0");
}
const TICKET_INCLUDE = {
    type: true,
    department: true,
    submittedBy: { select: { id: true, name: true, email: true } },
    assignedTo: { select: { id: true, name: true, email: true } },
    additionalUsers: {
        include: { user: { select: { id: true, name: true, email: true } } },
    },
    events: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, email: true } } },
    },
};
const PAGE_SIZE = 25;
const TICKET_LIST_INCLUDE = {
    type: true,
    department: true,
    submittedBy: { select: { id: true, name: true, email: true } },
    assignedTo: { select: { id: true, name: true, email: true } },
    _count: { select: { events: true, additionalUsers: true } },
};
const TICKET_DETAIL_INCLUDE = {
    type: true,
    department: true,
    submittedBy: { select: { id: true, name: true, email: true } },
    assignedTo: { select: { id: true, name: true, email: true } },
    additionalUsers: {
        include: { user: { select: { id: true, name: true, email: true } } },
    },
    events: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, email: true } } },
    },
};
let HelpdeskService = class HelpdeskService {
    prisma;
    emailService;
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    getTicketTypes() {
        return this.prisma.ticketType.findMany({ orderBy: { name: "asc" } });
    }
    createTicketType(name) {
        return this.prisma.ticketType.create({ data: { name } });
    }
    deleteTicketType(id) {
        return this.prisma.ticketType.delete({ where: { id } });
    }
    getTicketDepartments() {
        return this.prisma.ticketDepartment.findMany({ orderBy: { name: "asc" } });
    }
    createTicketDepartment(name) {
        return this.prisma.ticketDepartment.create({ data: { name } });
    }
    deleteTicketDepartment(id) {
        return this.prisma.ticketDepartment.delete({ where: { id } });
    }
    async findAll(userRoles, filters = {}) {
        const page = Math.max(1, filters.page || 1);
        const skip = (page - 1) * PAGE_SIZE;
        const where = {};
        if (filters.status)
            where.status = filters.status;
        if (filters.typeId)
            where.typeId = filters.typeId;
        if (filters.departmentId)
            where.departmentId = filters.departmentId;
        if (filters.priority === "high")
            where.priority = { gte: 7 };
        if (filters.priority === "medium")
            where.priority = { gte: 4, lte: 6 };
        if (filters.priority === "low")
            where.priority = { lte: 3 };
        if (filters.assignedToId === "unassigned")
            where.assignedToId = null;
        else if (filters.assignedToId)
            where.assignedToId = filters.assignedToId;
        const [tickets, total] = await Promise.all([
            this.prisma.helpdeskTicket.findMany({
                where,
                orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
                skip,
                take: PAGE_SIZE,
                include: TICKET_LIST_INCLUDE,
            }),
            this.prisma.helpdeskTicket.count({ where }),
        ]);
        return {
            tickets: tickets.map((t) => this.sanitizeTicket(t, userRoles)),
            total,
            page,
            pageSize: PAGE_SIZE,
            totalPages: Math.ceil(total / PAGE_SIZE),
        };
    }
    async findOne(id, userRoles) {
        const ticket = await this.prisma.helpdeskTicket.findUnique({
            where: { id },
            include: TICKET_DETAIL_INCLUDE,
        });
        if (!ticket)
            throw new common_1.NotFoundException("Ticket not found");
        return this.sanitizeTicket(ticket, userRoles);
    }
    async createTicket(data, submittedById) {
        const ticket = await this.prisma.helpdeskTicket.create({
            data: {
                typeId: data.typeId,
                departmentId: data.departmentId,
                serviceLocation: data.serviceLocation,
                priority: data.priority,
                computerName: data.computerName,
                message: data.message,
                privateMessage: data.privateMessage,
                submittedById,
                additionalUsers: {
                    create: data.additionalUserIds.map((userId) => ({ userId })),
                },
            },
            include: TICKET_INCLUDE,
        });
        await this.prisma.ticketEvent.create({
            data: {
                ticketId: ticket.id,
                description: "Ticket submitted",
                status: "New",
                minutes: 0,
                userId: submittedById,
                isSystemGenerated: true,
            },
        });
        this.emailService
            .sendTicketCreated({
            to: "hrithikbatra6@gmail.com",
            ticketNumber: formatTicketNumber(ticket.ticketNumber),
            ticketTitle: ticket.message.slice(0, 80),
            submitterName: ticket.submittedBy.name,
            priority: ticket.priority,
            department: ticket.department.name,
            type: ticket.type.name,
        })
            .catch(() => { });
        const itStaff = await this.prisma.user.findMany({
            where: {
                roles: { some: { role: { name: { in: ["it-staff", "it-manager"] } } } },
            },
            select: { email: true },
        });
        for (const staff of itStaff) {
            this.emailService
                .sendTicketCreated({
                to: "hrithikbatra6@gmail.com",
                ticketNumber: formatTicketNumber(ticket.ticketNumber),
                ticketTitle: ticket.message.slice(0, 80),
                submitterName: ticket.submittedBy.name,
                priority: ticket.priority,
                department: ticket.department.name,
                type: ticket.type.name,
            })
                .catch(() => { });
        }
        return ticket;
    }
    async updateTicket(id, data, userRoles) {
        if (!isITStaff(userRoles))
            throw new common_1.ForbiddenException("IT staff only");
        const { additionalUserIds, ...rest } = data;
        const ticket = await this.prisma.helpdeskTicket.update({
            where: { id },
            data: {
                ...rest,
                ...(additionalUserIds !== undefined && {
                    additionalUsers: {
                        deleteMany: {},
                        create: additionalUserIds.map((userId) => ({ userId })),
                    },
                }),
            },
            include: TICKET_INCLUDE,
        });
        return ticket;
    }
    async assignTicket(ticketId, assignedToId, actorRoles) {
        if (!actorRoles.includes("admin") && !actorRoles.includes("it-manager")) {
            throw new common_1.ForbiddenException("IT Manager or Admin only");
        }
        const ticket = await this.prisma.helpdeskTicket.update({
            where: { id: ticketId },
            data: { assignedToId },
            include: TICKET_INCLUDE,
        });
        if (ticket.assignedTo) {
            this.emailService
                .sendTicketAssigned({
                to: "hrithikbatra6@gmail.com",
                ticketNumber: formatTicketNumber(ticket.ticketNumber),
                ticketTitle: ticket.message.slice(0, 80),
                assigneeName: ticket.assignedTo.name,
            })
                .catch(() => { });
        }
        return ticket;
    }
    async acceptAs(ticketId, acceptType, userId, userRoles) {
        if (!isITStaff(userRoles))
            throw new common_1.ForbiddenException("IT staff only");
        const description = `Accepted as ${acceptType}`;
        const event = await this.prisma.ticketEvent.create({
            data: {
                ticketId,
                description,
                status: "Accepted",
                minutes: 0,
                userId,
                isSystemGenerated: true,
            },
            include: { user: { select: { id: true, name: true, email: true } } },
        });
        await this.prisma.helpdeskTicket.update({
            where: { id: ticketId },
            data: { status: "Accepted" },
        });
        const ticket = await this.prisma.helpdeskTicket.findUnique({
            where: { id: ticketId },
            include: {
                submittedBy: true,
                additionalUsers: { include: { user: true } },
            },
        });
        if (ticket) {
            const recipients = [
                ticket.submittedBy.email,
                ...ticket.additionalUsers.map((au) => au.user.email),
            ];
            this.emailService
                .sendTicketStatusChanged({
                to: "hrithikbatra6@gmail.com",
                ticketNumber: formatTicketNumber(ticket.ticketNumber),
                ticketTitle: ticket.message.slice(0, 80),
                newStatus: "Accepted",
                updatedByName: event.user.name,
                eventDescription: description,
            })
                .catch(() => { });
        }
        return event;
    }
    async addEvent(ticketId, data, actorRoles) {
        if (!isITStaff(actorRoles))
            throw new common_1.ForbiddenException("IT staff only");
        const event = await this.prisma.ticketEvent.create({
            data: {
                ticketId,
                description: data.description,
                status: data.status,
                minutes: data.minutes,
                userId: data.userId,
                isSystemGenerated: false,
            },
            include: { user: { select: { id: true, name: true, email: true } } },
        });
        await this.prisma.helpdeskTicket.update({
            where: { id: ticketId },
            data: { status: data.status },
        });
        const ticket = await this.prisma.helpdeskTicket.findUnique({
            where: { id: ticketId },
            include: {
                submittedBy: true,
                additionalUsers: { include: { user: true } },
            },
        });
        if (ticket) {
            const recipients = [
                ticket.submittedBy.email,
                ...ticket.additionalUsers.map((au) => au.user.email),
            ];
            if (data.status === "Complete" || data.status === "Rejected") {
                this.emailService
                    .sendTicketStatusChanged({
                    to: "hrithikbatra6@gmail.com",
                    ticketNumber: formatTicketNumber(ticket.ticketNumber),
                    ticketTitle: ticket.message.slice(0, 80),
                    newStatus: data.status,
                    updatedByName: event.user.name,
                    eventDescription: data.description,
                })
                    .catch(() => { });
            }
            else {
                this.emailService
                    .sendTicketEventAdded({
                    to: "hrithikbatra6@gmail.com",
                    ticketNumber: formatTicketNumber(ticket.ticketNumber),
                    ticketTitle: ticket.message.slice(0, 80),
                    eventDescription: data.description,
                    addedByName: event.user.name,
                })
                    .catch(() => { });
            }
        }
        return event;
    }
    async updateEvent(eventId, data, actorRoles) {
        if (!isITStaff(actorRoles))
            throw new common_1.ForbiddenException("IT staff only");
        const event = await this.prisma.ticketEvent.findUnique({
            where: { id: eventId },
        });
        if (!event)
            throw new common_1.NotFoundException("Event not found");
        if (event.isSystemGenerated) {
            throw new common_1.ForbiddenException("System generated events cannot be edited");
        }
        return this.prisma.ticketEvent.update({
            where: { id: eventId },
            data,
            include: { user: { select: { id: true, name: true, email: true } } },
        });
    }
    async deleteEvent(eventId, actorRoles) {
        if (!actorRoles.includes("admin")) {
            throw new common_1.ForbiddenException("Admin only");
        }
        const event = await this.prisma.ticketEvent.findUnique({
            where: { id: eventId },
        });
        if (!event)
            throw new common_1.NotFoundException("Event not found");
        if (event.isSystemGenerated) {
            throw new common_1.ForbiddenException("System generated events cannot be deleted");
        }
        return this.prisma.ticketEvent.delete({ where: { id: eventId } });
    }
    async getITStaff() {
        return this.prisma.user.findMany({
            where: {
                roles: {
                    some: { role: { name: { in: ["it-staff", "it-manager", "admin"] } } },
                },
            },
            select: { id: true, name: true, email: true },
        });
    }
    sanitizeTicket(ticket, userRoles) {
        if (!isITStaff(userRoles)) {
            return { ...ticket, privateMessage: undefined };
        }
        return ticket;
    }
    async search(query, userRoles, filters = {}) {
        if (!query || query.trim().length < 2)
            return {
                tickets: [],
                total: 0,
                page: 1,
                pageSize: PAGE_SIZE,
                totalPages: 0,
            };
        const term = query.trim().toLowerCase();
        const page = Math.max(1, filters.page || 1);
        const skip = (page - 1) * PAGE_SIZE;
        const where = {};
        if (filters.status)
            where.status = filters.status;
        const candidates = await this.prisma.helpdeskTicket.findMany({
            where: {
                ...where,
                OR: [
                    { message: { contains: term, mode: "insensitive" } },
                    { serviceLocation: { contains: term, mode: "insensitive" } },
                    { computerName: { contains: term, mode: "insensitive" } },
                    ...(this.extractTicketNumber(query)
                        ? [{ ticketNumber: this.extractTicketNumber(query) }]
                        : []),
                ],
            },
            include: TICKET_LIST_INCLUDE,
            orderBy: { createdAt: "desc" },
            take: 200,
        });
        const scored = candidates
            .map((ticket) => ({
            ticket,
            score: this.scoreTicket(ticket, term),
            matches: this.getMatchReasons(ticket, term),
        }))
            .filter((r) => r.score > 0)
            .sort((a, b) => b.score - a.score);
        const total = scored.length;
        const paginated = scored
            .slice(skip, skip + PAGE_SIZE)
            .map(r => ({
            ...this.sanitizeTicket(r.ticket, userRoles),
            _matchReasons: r.matches,
            events: undefined,
        }));
        return {
            tickets: paginated,
            total,
            page,
            pageSize: PAGE_SIZE,
            totalPages: Math.ceil(total / PAGE_SIZE),
        };
    }
    scoreTicket(ticket, term) {
        let score = 0;
        const msg = ticket.message?.toLowerCase() || "";
        const loc = ticket.serviceLocation?.toLowerCase() || "";
        const pc = ticket.computerName?.toLowerCase() || "";
        const num = `hd-${String(ticket.ticketNumber).padStart(4, "0")}`;
        if (num === term || String(ticket.ticketNumber) === term)
            score += 200;
        if (msg === term)
            score += 100;
        else if (msg.startsWith(term))
            score += 80;
        else if (msg.includes(term))
            score += 40;
        const wordRegex = new RegExp(`\\b${term}\\b`, "i");
        if (wordRegex.test(msg))
            score += 20;
        if (loc.includes(term))
            score += 30;
        if (pc.includes(term))
            score += 30;
        if (pc === term)
            score += 20;
        score += ticket.priority * 0.5;
        return score;
    }
    getMatchReasons(ticket, term) {
        const reasons = [];
        const t = term.toLowerCase();
        if (ticket.message?.toLowerCase().includes(t))
            reasons.push('message');
        if (ticket.serviceLocation?.toLowerCase().includes(t))
            reasons.push('location');
        if (ticket.computerName?.toLowerCase().includes(t))
            reasons.push('computer');
        if (ticket.submittedBy?.name?.toLowerCase().includes(t))
            reasons.push('submitter');
        if (ticket.assignedTo?.name?.toLowerCase().includes(t))
            reasons.push('assignee');
        if (ticket.type?.name?.toLowerCase().includes(t))
            reasons.push('type');
        if (ticket.department?.name?.toLowerCase().includes(t))
            reasons.push('department');
        if (ticket.events?.some((e) => e.description?.toLowerCase().includes(t) ||
            e.user?.name?.toLowerCase().includes(t)))
            reasons.push('events');
        return reasons;
    }
    extractTicketNumber(query) {
        const match = query.match(/^(?:hd-?)?(\d+)$/i);
        if (match)
            return parseInt(match[1]);
        return null;
    }
};
exports.HelpdeskService = HelpdeskService;
exports.HelpdeskService = HelpdeskService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], HelpdeskService);
//# sourceMappingURL=helpdesk.service.js.map