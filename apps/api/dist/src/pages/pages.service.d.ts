import { PrismaService } from '../prisma/prisma.service';
export declare class PagesService {
    private prisma;
    constructor(prisma: PrismaService);
    getPageBySlug(slug: string, userRoles: string[]): Promise<{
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
    getPageTree(userRoles: string[]): Promise<any[]>;
    private buildTree;
}
