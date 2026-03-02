import { PagesService } from "./pages.service";
export declare class PagesController {
    private pagesService;
    constructor(pagesService: PagesService);
    getTree(req: any, slug?: string): Promise<any[]>;
    createPage(req: any, body: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
    }>;
    updatePage(id: string, body: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
    }>;
    deletePage(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
    }>;
    addModule(pageId: string, body: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        position: number;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    reorderModules(pageId: string, body: any, req: any): Promise<void>;
    setPageRoles(pageId: string, body: any, req: any): Promise<({
        role: {
            id: string;
            name: string;
            createdAt: Date;
        };
    } & {
        roleId: string;
        pageId: string;
    })[]>;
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
