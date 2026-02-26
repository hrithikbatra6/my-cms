import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' }
  })

  const viewerRole = await prisma.role.upsert({
    where: { name: 'viewer' },
    update: {},
    create: { name: 'viewer' }
  })

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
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
  })

  // Create a test page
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
  })

  console.log('Seed complete:', { adminUser, homePage })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())