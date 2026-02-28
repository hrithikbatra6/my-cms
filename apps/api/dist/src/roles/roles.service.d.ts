import { PrismaService } from '../prisma/prisma.service';
export declare class RolesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        _count: {
            users: number;
            pageRoles: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
    })[]>;
    createRole(name: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
    }>;
}
