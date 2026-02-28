import { RolesService } from "./roles.service";
export declare class RolesController {
    private rolesService;
    constructor(rolesService: RolesService);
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
    createRole(body: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
    }>;
}
