import { PagesService } from './pages.service';
export declare class PagesController {
    private pagesService;
    constructor(pagesService: PagesService);
    getTree(req: any): Promise<any[]>;
    getPage(slug: string, req: any): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.PageStatus;
        parentId: string | null;
        modules: {
            id: string;
            moduleType: string;
            position: number;
            config: import("@prisma/client/runtime/library").JsonValue;
        }[];
    }>;
}
