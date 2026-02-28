import { ModulesService } from './modules.service';
export declare class ModulesController {
    private modulesService;
    constructor(modulesService: ModulesService);
    updateModule(id: string, body: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
    deleteModule(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
}
