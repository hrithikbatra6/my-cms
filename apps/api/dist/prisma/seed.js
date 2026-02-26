"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    const adminRole = await prisma.role.upsert({
        where: { name: 'admin' },
        update: {},
        create: { name: 'admin' }
    });
    const viewerRole = await prisma.role.upsert({
        where: { name: 'viewer' },
        update: {},
        create: { name: 'viewer' }
    });
    const hashedPassword = await bcrypt_1.default.hash('admin123', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@cms.com' },
        update: {},
        create: {
            email: 'admin@cms.com',
            name: 'System Admin',
            password: hashedPassword,
            roles: {
                create: { roleId: adminRole.id }
            }
        }
    });
    const homePage = await prisma.page.upsert({
        where: { slug: 'home' },
        update: {},
        create: {
            title: 'Home',
            slug: 'home',
            status: 'PUBLISHED',
            position: 0,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: {
                        content: 'Welcome to the CMS. This is your home page.'
                    }
                }
            }
        }
    });
    console.log('Seed complete:', { adminUser, homePage });
}
main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map