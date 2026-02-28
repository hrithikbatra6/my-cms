import { ModulesService } from './modules.service';
export declare class ModulesController {
    private modulesService;
    constructor(modulesService: ModulesService);
    updateModule(id: string, body: any, req: any): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteModule(id: string, req: any): Promise<{
        id: string;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
        position: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
