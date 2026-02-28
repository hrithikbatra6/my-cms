import { PrismaService } from "../prisma/prisma.service";
export declare class PagesService {
    private prisma;
    constructor(prisma: PrismaService);
    getPageBySlug(slug: string, userRoles: string[]): Promise<{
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
    private buildBreadcrumbs;
    getPageTree(userRoles: string[], currentSlug?: string): Promise<any[]>;
    private buildTree;
    addModule(pageId: string, moduleType: string, config: any, position: number): Promise<{
        id: string;
        position: number;
        createdAt: Date;
        updatedAt: Date;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    updateModule(moduleId: string, config: any): Promise<{
        id: string;
        position: number;
        createdAt: Date;
        updatedAt: Date;
        pageId: string;
        moduleType: string;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    reorderModule(pageId: string, moduleId: string, direction: 'up' | 'down'): Promise<void>;
}
