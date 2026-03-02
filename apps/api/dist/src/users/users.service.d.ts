import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from 'src/audit/audit.service';
export declare class UsersService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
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
        actorId: string;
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
    updateUserRoles(userId: string, roleIds: string[], actorId: string): Promise<{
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
    deleteUser(userId: string, actorId: string): Promise<void>;
}
