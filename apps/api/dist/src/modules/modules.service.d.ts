import { PrismaService } from '../prisma/prisma.service';
export declare class ModulesService {
    private prisma;
    constructor(prisma: PrismaService);
    updateModule(moduleId: string, config: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
    deleteModule(moduleId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
    reorderModule(pageId: string, moduleId: string, direction: 'up' | 'down'): Promise<void>;
}
