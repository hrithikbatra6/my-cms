import { PrismaService } from '../prisma/prisma.service';
export declare class ModulesService {
    private prisma;
    constructor(prisma: PrismaService);
    updateModule(moduleId: string, config: any): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteModule(moduleId: string): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    reorderModule(pageId: string, moduleId: string, direction: 'up' | 'down'): Promise<void>;
}
