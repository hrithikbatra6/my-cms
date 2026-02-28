import { PagesService } from "./pages.service";
export declare class PagesController {
    private pagesService;
    constructor(pagesService: PagesService);
    getTree(req: any, slug?: string): Promise<any[]>;
    createPage(req: any, body: any): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updatePage(id: string, body: any): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deletePage(id: string): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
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
    getPageRoles(pageId: string): Promise<({
        role: {
            id: string;
            createdAt: Date;
            name: string;
        };
    } & {
        pageId: string;
        roleId: string;
    })[]>;
    setPageRoles(pageId: string, body: any): Promise<({
        role: {
            id: string;
            createdAt: Date;
            name: string;
        };
    } & {
        pageId: string;
        roleId: string;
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
