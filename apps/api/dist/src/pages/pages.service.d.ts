import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "src/audit/audit.service";
export declare function generateSlug(title: string, parentSlug?: string): string;
export declare class PagesService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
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
    addModule(pageId: string, moduleType: string, config: any, position: number, userId: string): Promise<{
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
    reorderModule(pageId: string, moduleId: string, direction: "up" | "down", userId: string): Promise<void>;
    createPage(data: {
        title: string;
        slug: string;
        parentId: string | null;
        status: "DRAFT" | "PUBLISHED";
        createdBy: string;
    }): Promise<{
        id: string;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updatePage(pageId: string, data: any, userId: string): Promise<{
        id: string;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deletePage(pageId: string, userId: string): Promise<{
        id: string;
        slug: string;
        title: string;
        status: import("@prisma/client").$Enums.PageStatus;
        publishAt: Date | null;
        isTemplate: boolean;
        position: number;
        parentId: string | null;
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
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
    setPageRoles(pageId: string, roleIds: string[], userId: string): Promise<({
        role: {
            id: string;
            createdAt: Date;
            name: string;
        };
    } & {
        pageId: string;
        roleId: string;
    })[]>;
}
