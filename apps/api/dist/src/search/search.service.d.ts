import { PrismaService } from '../prisma/prisma.service';
export declare class SearchService {
    private prisma;
    constructor(prisma: PrismaService);
    search(query: string, userRoles: string[]): Promise<SearchResult[]>;
    private scoreMatch;
    private extractModuleText;
    private extractExcerpt;
}
export interface SearchResult {
    pageId: string;
    title: string;
    slug: string;
    excerpt: string;
    score: number;
}
