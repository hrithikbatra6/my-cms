import { UsersService } from "./users.service";
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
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
    createUser(body: any, req: any): Promise<{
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
    updateRoles(id: string, body: any, req: any): Promise<{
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
    deleteUser(id: string, req: any): Promise<void>;
}
