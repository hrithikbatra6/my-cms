import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../email/email.service";
export declare class HelpdeskService {
    private prisma;
    private emailService;
    constructor(prisma: PrismaService, emailService: EmailService);
    getTicketTypes(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
    }[]>;
    createTicketType(name: string): import("@prisma/client").Prisma.Prisma__TicketTypeClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    deleteTicketType(id: string): import("@prisma/client").Prisma.Prisma__TicketTypeClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    getTicketDepartments(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
    }[]>;
    createTicketDepartment(name: string): import("@prisma/client").Prisma.Prisma__TicketDepartmentClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    deleteTicketDepartment(id: string): import("@prisma/client").Prisma.Prisma__TicketDepartmentClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(userRoles: string[], filters?: {
        status?: string;
        typeId?: string;
        departmentId?: string;
        assignedToId?: string;
        priority?: string;
        page?: number;
    }): Promise<{
        tickets: any[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
    }>;
    findOne(id: string, userRoles: string[]): Promise<any>;
    createTicket(data: {
        typeId: string;
        departmentId: string;
        serviceLocation: string;
        additionalUserIds: string[];
        priority: number;
        computerName?: string;
        message: string;
        privateMessage?: string;
    }, submittedById: string): Promise<{
        type: {
            id: string;
            name: string;
            createdAt: Date;
        };
        department: {
            id: string;
            name: string;
            createdAt: Date;
        };
        submittedBy: {
            id: string;
            name: string;
            email: string;
        };
        assignedTo: {
            id: string;
            name: string;
            email: string;
        } | null;
        additionalUsers: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            userId: string;
            ticketId: string;
        })[];
        events: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            status: string;
            updatedAt: Date;
            userId: string;
            ticketId: string;
            description: string;
            minutes: number;
            isSystemGenerated: boolean;
        })[];
    } & {
        id: string;
        createdAt: Date;
        ticketNumber: number;
        typeId: string;
        departmentId: string;
        serviceLocation: string;
        priority: number;
        computerName: string | null;
        message: string;
        privateMessage: string | null;
        status: string;
        submittedById: string;
        assignedToId: string | null;
        updatedAt: Date;
    }>;
    updateTicket(id: string, data: Partial<{
        typeId: string;
        departmentId: string;
        serviceLocation: string;
        additionalUserIds: string[];
        priority: number;
        computerName: string;
        message: string;
        privateMessage: string;
    }>, userRoles: string[]): Promise<{
        type: {
            id: string;
            name: string;
            createdAt: Date;
        };
        department: {
            id: string;
            name: string;
            createdAt: Date;
        };
        submittedBy: {
            id: string;
            name: string;
            email: string;
        };
        assignedTo: {
            id: string;
            name: string;
            email: string;
        } | null;
        additionalUsers: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            userId: string;
            ticketId: string;
        })[];
        events: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            status: string;
            updatedAt: Date;
            userId: string;
            ticketId: string;
            description: string;
            minutes: number;
            isSystemGenerated: boolean;
        })[];
    } & {
        id: string;
        createdAt: Date;
        ticketNumber: number;
        typeId: string;
        departmentId: string;
        serviceLocation: string;
        priority: number;
        computerName: string | null;
        message: string;
        privateMessage: string | null;
        status: string;
        submittedById: string;
        assignedToId: string | null;
        updatedAt: Date;
    }>;
    assignTicket(ticketId: string, assignedToId: string, actorRoles: string[]): Promise<{
        type: {
            id: string;
            name: string;
            createdAt: Date;
        };
        department: {
            id: string;
            name: string;
            createdAt: Date;
        };
        submittedBy: {
            id: string;
            name: string;
            email: string;
        };
        assignedTo: {
            id: string;
            name: string;
            email: string;
        } | null;
        additionalUsers: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            userId: string;
            ticketId: string;
        })[];
        events: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            status: string;
            updatedAt: Date;
            userId: string;
            ticketId: string;
            description: string;
            minutes: number;
            isSystemGenerated: boolean;
        })[];
    } & {
        id: string;
        createdAt: Date;
        ticketNumber: number;
        typeId: string;
        departmentId: string;
        serviceLocation: string;
        priority: number;
        computerName: string | null;
        message: string;
        privateMessage: string | null;
        status: string;
        submittedById: string;
        assignedToId: string | null;
        updatedAt: Date;
    }>;
    acceptAs(ticketId: string, acceptType: "User" | "Infrastructure" | "Project" | "External", userId: string, userRoles: string[]): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        status: string;
        updatedAt: Date;
        userId: string;
        ticketId: string;
        description: string;
        minutes: number;
        isSystemGenerated: boolean;
    }>;
    addEvent(ticketId: string, data: {
        description: string;
        status: string;
        minutes: number;
        userId: string;
    }, actorRoles: string[]): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        status: string;
        updatedAt: Date;
        userId: string;
        ticketId: string;
        description: string;
        minutes: number;
        isSystemGenerated: boolean;
    }>;
    updateEvent(eventId: string, data: {
        description?: string;
        status?: string;
        minutes?: number;
        userId?: string;
    }, actorRoles: string[]): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        status: string;
        updatedAt: Date;
        userId: string;
        ticketId: string;
        description: string;
        minutes: number;
        isSystemGenerated: boolean;
    }>;
    deleteEvent(eventId: string, actorRoles: string[]): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        updatedAt: Date;
        userId: string;
        ticketId: string;
        description: string;
        minutes: number;
        isSystemGenerated: boolean;
    }>;
    getITStaff(): Promise<{
        id: string;
        name: string;
        email: string;
    }[]>;
    private sanitizeTicket;
    search(query: string, userRoles: string[], filters?: {
        status?: string;
        page?: number;
    }): Promise<{
        tickets: any[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
    }>;
    private scoreTicket;
    private getMatchReasons;
    private extractTicketNumber;
}
