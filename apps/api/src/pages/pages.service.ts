/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PagesService {
  constructor(private prisma: PrismaService) {}

  async getPageBySlug(slug: string, userRoles: string[]) {
    const page = await this.prisma.page.findUnique({
      where: { slug },
      include: {
        roles: { include: { role: true } },
        modules: {
          orderBy: { position: "asc" },
          include: { roles: { include: { role: true } } },
        },
      },
    });

    if (!page) throw new NotFoundException(`Page "${slug}" not found`);

    const pageRoleNames = page.roles.map((pr) => pr.role.name);
    const isAdmin = userRoles.includes("admin");

    if (pageRoleNames.length > 0 && !isAdmin) {
      const hasAccess = pageRoleNames.some((role) => userRoles.includes(role));
      if (!hasAccess)
        throw new ForbiddenException("You do not have access to this page");
    }

    const allowedModules = page.modules.filter((module) => {
      if (isAdmin) return true;
      const moduleRoleNames = module.roles.map((mr) => mr.role.name);
      if (moduleRoleNames.length === 0) return true;
      return moduleRoleNames.some((role) => userRoles.includes(role));
    });

    // Build breadcrumb by walking up parentId chain
    const breadcrumbs = await this.buildBreadcrumbs(page.id);

    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      status: page.status,
      parentId: page.parentId,
      breadcrumbs,
      modules: allowedModules.map((m) => ({
        id: m.id,
        moduleType: m.moduleType,
        position: m.position,
        config: m.config,
      })),
    };
  }

  private async buildBreadcrumbs(
    pageId: string,
  ): Promise<{ title: string; slug: string }[]> {
    const crumbs: { title: string; slug: string }[] = [];
    let currentId: string | null = pageId;

    // Walk up the tree until we reach the root
    while (currentId) {
      const page = await this.prisma.page.findUnique({
        where: { id: currentId },
        select: { id: true, title: true, slug: true, parentId: true },
      });

      if (!page) break;

      // Add to front so order is root → current
      crumbs.unshift({ title: page.title, slug: page.slug });
      currentId = page.parentId;
    }

    return crumbs;
  }

  async getPageTree(userRoles: string[], currentSlug?: string) {
    const isAdmin = userRoles.includes("admin");

    const pages = await this.prisma.page.findMany({
      where: isAdmin ? {} : { status: "PUBLISHED" },
      include: {
        roles: { include: { role: true } },
      },
      orderBy: { position: "asc" },
    });

    // Filter by role access
    const accessiblePages = pages.filter((page) => {
      if (isAdmin) return true;
      const pageRoleNames = page.roles.map((pr) => pr.role.name);
      if (pageRoleNames.length === 0) return true;
      return pageRoleNames.some((role) => userRoles.includes(role));
    });

    // Build ancestor slug set for active branch detection
    // e.g. if currentSlug is 'departments/hr'
    // we need to mark 'departments' and 'home' as ancestors
    const ancestorIds = new Set<string>();
    if (currentSlug) {
      const currentPage = accessiblePages.find((p) => p.slug === currentSlug);
      if (currentPage) {
        let parentId = currentPage.parentId;
        while (parentId) {
          ancestorIds.add(parentId);
          const parent = accessiblePages.find((p) => p.id === parentId);
          parentId = parent?.parentId ?? null;
        }
      }
    }

    return this.buildTree(accessiblePages, null, currentSlug, ancestorIds);
  }

  private buildTree(
    pages: any[],
    parentId: string | null,
    currentSlug?: string,
    ancestorIds?: Set<string>,
  ): any[] {
    return pages
      .filter((page) => page.parentId === parentId)
      .map((page) => ({
        id: page.id,
        title: page.title,
        slug: page.slug,
        position: page.position,
        status: page.status,
        isActive: page.slug === currentSlug,
        isAncestor: ancestorIds?.has(page.id) ?? false,
        children: this.buildTree(pages, page.id, currentSlug, ancestorIds),
      }));
  }
  async addModule(
    pageId: string,
    moduleType: string,
    config: any,
    position: number,
  ) {
    // Shift existing modules down to make room
    await this.prisma.pageModule.updateMany({
      where: { pageId, position: { gte: position } },
      data: { position: { increment: 1 } },
    });

    return this.prisma.pageModule.create({
      data: { pageId, moduleType, config, position },
    });
  }

  async updateModule(moduleId: string, config: any) {
    return this.prisma.pageModule.update({
      where: { id: moduleId },
      data: { config },
    });
  }
  async reorderModule(pageId: string, moduleId: string, direction: 'up' | 'down') {
    const modules = await this.prisma.pageModule.findMany({
      where: { pageId },
      orderBy: { position: 'asc' }
    })

    const currentIndex = modules.findIndex(m => m.id === moduleId)
    if (currentIndex === -1) return

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (swapIndex < 0 || swapIndex >= modules.length) return

    const current = modules[currentIndex]
    const swap = modules[swapIndex]

    await this.prisma.$transaction([
      this.prisma.pageModule.update({
        where: { id: current.id },
        data: { position: swap.position }
      }),
      this.prisma.pageModule.update({
        where: { id: swap.id },
        data: { position: current.position }
      })
    ])
  }
}
