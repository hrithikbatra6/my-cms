import { ModulesService } from './modules.service';
export declare class ModulesController {
    private modulesService;
    constructor(modulesService: ModulesService);
    updateModule(id: string, body: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
    deleteModule(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        pageId: string;
    }>;
}
