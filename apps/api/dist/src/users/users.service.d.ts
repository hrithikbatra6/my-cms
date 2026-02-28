import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: Date;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            userId: string;
            roleId: string;
        })[];
    }[]>;
    createUser(data: {
        email: string;
        name: string;
        password: string;
        roleIds: string[];
    }): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: Date;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            userId: string;
            roleId: string;
        })[];
    }>;
    updateUserRoles(userId: string, roleIds: string[]): Promise<{
        id: string;
        email: string;
        name: string;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            userId: string;
            roleId: string;
        })[];
    } | null>;
    deleteUser(userId: string): Promise<{
        id: string;
        email: string;
        name: string;
        password: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
