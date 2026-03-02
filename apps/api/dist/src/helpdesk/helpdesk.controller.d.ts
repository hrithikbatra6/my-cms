import { HelpdeskService } from './helpdesk.service';
export declare class HelpdeskController {
    private helpdeskService;
    constructor(helpdeskService: HelpdeskService);
    getTypes(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
    }[]>;
    createType(body: {
        name: string;
    }): import("@prisma/client").Prisma.Prisma__TicketTypeClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    deleteType(id: string): import("@prisma/client").Prisma.Prisma__TicketTypeClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    getDepartments(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
    }[]>;
    createDepartment(body: {
        name: string;
    }): import("@prisma/client").Prisma.Prisma__TicketDepartmentClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    deleteDepartment(id: string): import("@prisma/client").Prisma.Prisma__TicketDepartmentClient<{
        id: string;
        name: string;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    getITStaff(): Promise<{
        id: string;
        name: string;
        email: string;
    }[]>;
    findAll(req: any, query: any): Promise<{
        tickets: any[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
    }>;
    search(req: any, q: string, page?: string): Promise<{
        tickets: any[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
    }>;
    findOne(id: string, req: any): Promise<any>;
    createTicket(body: any, req: any): Promise<{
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
    updateTicket(id: string, body: any, req: any): Promise<{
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
    assignTicket(id: string, body: {
        assignedToId: string;
    }, req: any): Promise<{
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
    acceptAs(id: string, body: {
        acceptType: 'User' | 'Infrastructure' | 'Project' | 'External';
    }, req: any): Promise<{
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
    addEvent(ticketId: string, body: any, req: any): Promise<{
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
    updateEvent(eventId: string, body: any, req: any): Promise<{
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
    deleteEvent(eventId: string, req: any): Promise<{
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
}
