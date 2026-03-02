import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
export declare class MediaService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditService);
    saveFile(file: Express.Multer.File, userId: string): Promise<{
        id: string;
        createdAt: Date;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
        url: string;
        uploadedBy: string;
    }>;
    findAll(): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
        url: string;
        uploadedBy: string;
    })[]>;
    deleteFile(fileId: string, userId: string): Promise<void>;
}
