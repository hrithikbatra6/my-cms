"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    const adminRole = await prisma.role.upsert({
        where: { name: 'admin' },
        update: {},
        create: { name: 'admin' }
    });
    const hrRole = await prisma.role.upsert({
        where: { name: 'hr-staff' },
        update: {},
        create: { name: 'hr-staff' }
    });
    const viewerRole = await prisma.role.upsert({
        where: { name: 'viewer' },
        update: {},
        create: { name: 'viewer' }
    });
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@cms.com' },
        update: {},
        create: {
            email: 'admin@cms.com',
            name: 'System Admin',
            password: hashedPassword,
            roles: { create: { roleId: adminRole.id } }
        }
    });
    const hrUser = await prisma.user.upsert({
        where: { email: 'hr@cms.com' },
        update: {},
        create: {
            email: 'hr@cms.com',
            name: 'HR User',
            password: await bcrypt.hash('hr123', 10),
            roles: { create: { roleId: hrRole.id } }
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
            parentId: null,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'Welcome to the CMS. This is your home page.' }
                }
            }
        }
    });
    const aboutPage = await prisma.page.upsert({
        where: { slug: 'about' },
        update: {},
        create: {
            title: 'About',
            slug: 'about',
            status: 'PUBLISHED',
            position: 1,
            parentId: homePage.id,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'About our organization.' }
                }
            }
        }
    });
    const departmentsPage = await prisma.page.upsert({
        where: { slug: 'departments' },
        update: {},
        create: {
            title: 'Departments',
            slug: 'departments',
            status: 'PUBLISHED',
            position: 2,
            parentId: homePage.id,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'Our departments.' }
                }
            }
        }
    });
    const policiesPage = await prisma.page.upsert({
        where: { slug: 'policies' },
        update: {},
        create: {
            title: 'Policies',
            slug: 'policies',
            status: 'PUBLISHED',
            position: 3,
            parentId: homePage.id,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'Company policies.' }
                }
            }
        }
    });
    const hrPage = await prisma.page.upsert({
        where: { slug: 'departments/hr' },
        update: {},
        create: {
            title: 'HR',
            slug: 'departments/hr',
            status: 'PUBLISHED',
            position: 0,
            parentId: departmentsPage.id,
            createdBy: adminUser.id,
            modules: {
                create: [
                    {
                        moduleType: 'Breadcrumb',
                        position: 0,
                        config: {}
                    },
                    {
                        moduleType: 'RichText',
                        position: 1,
                        config: { content: 'HR department portal. Restricted to HR staff.' }
                    }
                ]
            }
        }
    });
    await prisma.pageRole.upsert({
        where: { pageId_roleId: { pageId: hrPage.id, roleId: hrRole.id } },
        update: {},
        create: { pageId: hrPage.id, roleId: hrRole.id }
    });
    await prisma.pageRole.upsert({
        where: { pageId_roleId: { pageId: hrPage.id, roleId: adminRole.id } },
        update: {},
        create: { pageId: hrPage.id, roleId: adminRole.id }
    });
    const engineeringPage = await prisma.page.upsert({
        where: { slug: 'departments/engineering' },
        update: {},
        create: {
            title: 'Engineering',
            slug: 'departments/engineering',
            status: 'PUBLISHED',
            position: 1,
            parentId: departmentsPage.id,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'Engineering department.' }
                }
            }
        }
    });
    const leavePolicyPage = await prisma.page.upsert({
        where: { slug: 'policies/leave' },
        update: {},
        create: {
            title: 'Leave Policy',
            slug: 'policies/leave',
            status: 'PUBLISHED',
            position: 0,
            parentId: policiesPage.id,
            createdBy: adminUser.id,
            modules: {
                create: {
                    moduleType: 'RichText',
                    position: 0,
                    config: { content: 'Leave policy details.' }
                }
            }
        }
    });
    console.log('Seed complete. Pages created:');
    console.log('  Home > About');
    console.log('  Home > Departments > HR (restricted to hr-staff + admin)');
    console.log('  Home > Departments > Engineering');
    console.log('  Home > Policies > Leave Policy');
}
main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map