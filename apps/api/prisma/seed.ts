import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // ── Roles ──────────────────────────────────────────
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' }
  })

  const hrRole = await prisma.role.upsert({
    where: { name: 'hr-staff' },
    update: {},
    create: { name: 'hr-staff' }
  })

  const viewerRole = await prisma.role.upsert({
    where: { name: 'viewer' },
    update: {},
    create: { name: 'viewer' }
  })

  // ── Users ──────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('admin123', 10)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@cms.com' },
    update: {},
    create: {
      email: 'admin@cms.com',
      name: 'System Admin',
      password: hashedPassword,
      roles: { create: { roleId: adminRole.id } }
    }
  })

  const hrUser = await prisma.user.upsert({
    where: { email: 'hr@cms.com' },
    update: {},
    create: {
      email: 'hr@cms.com',
      name: 'HR User',
      password: await bcrypt.hash('hr123', 10),
      roles: { create: { roleId: hrRole.id } }
    }
  })

  // ── Pages ──────────────────────────────────────────

  // Root page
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
  })

  // Top-level pages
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
  })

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
  })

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
  })

  // Child pages under Departments
  // HR page — restricted to hr-staff and admin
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
  })

  // Assign hr-staff role restriction to HR page
  await prisma.pageRole.upsert({
    where: { pageId_roleId: { pageId: hrPage.id, roleId: hrRole.id } },
    update: {},
    create: { pageId: hrPage.id, roleId: hrRole.id }
  })

  // Also allow admins to see it
  await prisma.pageRole.upsert({
    where: { pageId_roleId: { pageId: hrPage.id, roleId: adminRole.id } },
    update: {},
    create: { pageId: hrPage.id, roleId: adminRole.id }
  })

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
  })

  // Child page under Policies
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
  })

  console.log('Seed complete. Pages created:')
  console.log('  Home > About')
  console.log('  Home > Departments > HR (restricted to hr-staff + admin)')
  console.log('  Home > Departments > Engineering')
  console.log('  Home > Policies > Leave Policy')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())