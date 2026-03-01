import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
export declare class ModulesService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
    updateModule(moduleId: string, config: any, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
    deleteModule(moduleId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
}
