import { UsersService } from "./users.service";
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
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
    createUser(body: any, req: any): Promise<{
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
    updateRoles(id: string, body: any, req: any): Promise<{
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
    deleteUser(id: string, req: any): Promise<void>;
}
