/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PagesService {
  constructor(private prisma: PrismaService) {}

  async getPageBySlug(slug: string, userRoles: string[]) {
    // 1. Find the page with its roles and modules
    const page = await this.prisma.page.findUnique({
      where: { slug },
      include: {
        roles: {
          include: { role: true }
        },
        modules: {
          orderBy: { position: 'asc' },
          include: {
            roles: {
              include: { role: true }
            }
          }
        }
      }
    })

    // 2. Page not found
    if (!page) {
      throw new NotFoundException(`Page "${slug}" not found`)
    }

    // 3. Check page access
    // If page has no roles assigned = visible to everyone
    // If page has roles = user must have at least one matching role
    const pageRoleNames = page.roles.map(pr => pr.role.name)
    const isAdmin = userRoles.includes('admin')

    if (pageRoleNames.length > 0 && !isAdmin) {
      const hasAccess = pageRoleNames.some(role => userRoles.includes(role))
      if (!hasAccess) {
        throw new ForbiddenException('You do not have access to this page')
      }
    }

    // 4. Filter modules by user roles
    // Admin sees all modules
    // Others only see modules with no role restriction
    // or modules where their role is listed
    const allowedModules = page.modules.filter(module => {
      if (isAdmin) return true

      const moduleRoleNames = module.roles.map(mr => mr.role.name)

      // No role restriction = visible to everyone
      if (moduleRoleNames.length === 0) return true

      // Has role restriction = user must have matching role
      return moduleRoleNames.some(role => userRoles.includes(role))
    })

    // 5. Return clean response
    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      status: page.status,
      parentId: page.parentId,
      modules: allowedModules.map(m => ({
        id: m.id,
        moduleType: m.moduleType,
        position: m.position,
        config: m.config,
      }))
    }
  }

  async getPageTree(userRoles: string[]) {
    const isAdmin = userRoles.includes('admin')

    // Fetch all published pages with their roles
    // Admins also see drafts
    const pages = await this.prisma.page.findMany({
      where: isAdmin ? {} : { status: 'PUBLISHED' },
      include: {
        roles: {
          include: { role: true }
        }
      },
      orderBy: { position: 'asc' }
    })

    // Filter pages by user roles
    const accessiblePages = pages.filter(page => {
      if (isAdmin) return true

      const pageRoleNames = page.roles.map(pr => pr.role.name)

      // No restriction = visible to all
      if (pageRoleNames.length === 0) return true

      return pageRoleNames.some(role => userRoles.includes(role))
    })

    // Build nested tree from flat list
    return this.buildTree(accessiblePages)
  }

  private buildTree(pages: any[], parentId: string | null = null): any[] {
    return pages
      .filter(page => page.parentId === parentId)
      .map(page => ({
        id: page.id,
        title: page.title,
        slug: page.slug,
        position: page.position,
        status: page.status,
        children: this.buildTree(pages, page.id)
      }))
  }
}