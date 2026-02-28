import { PagesService } from './pages.service';
export declare class PagesController {
    private pagesService;
    constructor(pagesService: PagesService);
    getTree(req: any, slug?: string): Promise<any[]>;
    addModule(pageId: string, body: any): Promise<{
        id: string;
        position: number;
        createdAt: Date;
        updatedAt: Date;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    reorderModules(pageId: string, body: any): Promise<void>;
    getPage(req: any): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.PageStatus;
        parentId: string | null;
        breadcrumbs: {
            title: string;
            slug: string;
        }[];
        modules: {
            id: string;
            moduleType: string;
            position: number;
            config: import("@prisma/client/runtime/library").JsonValue;
        }[];
    }>;
}
