import { AuditService } from './audit.service';
export declare class AuditController {
    private auditService;
    constructor(auditService: AuditService);
    findAll(action?: string, userId?: string, entityType?: string, limit?: string): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
    } & {
        action: string;
        userId: string;
        entityType: string;
        id: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
    })[]>;
    findByEntity(type: string, id: string): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
    } & {
        action: string;
        userId: string;
        entityType: string;
        id: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
    })[]>;
}
