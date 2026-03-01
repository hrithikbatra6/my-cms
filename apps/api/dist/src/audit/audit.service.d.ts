import { PrismaService } from '../prisma/prisma.service';
export type AuditAction = 'PAGE_CREATED' | 'PAGE_UPDATED' | 'PAGE_DELETED' | 'PAGE_ROLES_UPDATED' | 'MODULE_CREATED' | 'MODULE_UPDATED' | 'MODULE_DELETED' | 'MODULE_REORDERED' | 'USER_CREATED' | 'USER_DELETED' | 'USER_ROLES_UPDATED' | 'ROLE_CREATED';
export interface LogEntryData {
    userId: string;
    action: AuditAction;
    entityType: 'page' | 'module' | 'user' | 'role';
    entityId: string;
    metadata?: Record<string, any>;
}
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    log(data: LogEntryData): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        action: string;
        entityType: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findAll(filters?: {
        action?: string;
        userId?: string;
        entityType?: string;
        limit?: number;
    }): Promise<({
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        action: string;
        entityType: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    })[]>;
    findByEntity(entityType: string, entityId: string): Promise<({
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        action: string;
        entityType: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    })[]>;
}
