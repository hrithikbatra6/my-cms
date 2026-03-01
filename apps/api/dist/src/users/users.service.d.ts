import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from 'src/audit/audit.service';
export declare class UsersService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
    findAll(): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            roleId: string;
            userId: string;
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
        name: string;
        createdAt: Date;
        email: string;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            roleId: string;
            userId: string;
        })[];
    }>;
    updateUserRoles(userId: string, roleIds: string[], actorId: string): Promise<{
        id: string;
        name: string;
        email: string;
        roles: ({
            role: {
                id: string;
                name: string;
                createdAt: Date;
            };
        } & {
            roleId: string;
            userId: string;
        })[];
    } | null>;
    deleteUser(userId: string, actorId: string): Promise<void>;
}
