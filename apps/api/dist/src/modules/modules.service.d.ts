import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
export declare class ModulesService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
    updateModule(moduleId: string, config: any, userId: string): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteModule(moduleId: string, userId: string): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
