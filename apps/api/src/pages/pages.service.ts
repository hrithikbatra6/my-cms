/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "src/audit/audit.service";

export function generateSlug(title: string, parentSlug?: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // remove special chars
    .replace(/\s+/g, "-") // spaces to hyphens
    .replace(/-+/g, "-"); // collapse multiple hyphens

  // If parent slug provided, prefix it
  // e.g. parent='departments', title='Finance' → 'departments/finance'
  return parentSlug ? `${parentSlug}/${base}` : base;
}

@Injectable()
export class PagesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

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
    userId: string,
  ) {
    await this.prisma.pageModule.updateMany({
      where: { pageId, position: { gte: position } },
      data: { position: { increment: 1 } },
    });

    const module = await this.prisma.pageModule.create({
      data: { pageId, moduleType, config, position },
    });

    await this.auditService.log({
      userId,
      action: "MODULE_CREATED",
      entityType: "module",
      entityId: module.id,
      metadata: { pageId, moduleType, position },
    });

    return module;
  }

  async updateModule(moduleId: string, config: any) {
    return this.prisma.pageModule.update({
      where: { id: moduleId },
      data: { config },
    });
  }

  async reorderModule(
    pageId: string,
    moduleId: string,
    direction: "up" | "down",
    userId: string,
  ) {
    const modules = await this.prisma.pageModule.findMany({
      where: { pageId },
      orderBy: { position: "asc" },
    });

    const currentIndex = modules.findIndex((m) => m.id === moduleId);
    if (currentIndex === -1) return;

    const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= modules.length) return;

    const current = modules[currentIndex];
    const swap = modules[swapIndex];

    await this.prisma.$transaction([
      this.prisma.pageModule.update({
        where: { id: current.id },
        data: { position: swap.position },
      }),
      this.prisma.pageModule.update({
        where: { id: swap.id },
        data: { position: current.position },
      }),
    ]);

    await this.auditService.log({
      userId,
      action: "MODULE_REORDERED",
      entityType: "module",
      entityId: moduleId,
      metadata: { pageId, direction },
    });
  }

  async createPage(data: {
    title: string;
    slug: string;
    parentId: string | null;
    status: "DRAFT" | "PUBLISHED";
    createdBy: string;
  }) {
    const existing = await this.prisma.page.findUnique({
      where: { slug: data.slug },
    });
    if (existing)
      throw new ConflictException(`Slug "${data.slug}" is already in use`);

    const siblings = await this.prisma.page.findMany({
      where: { parentId: data.parentId },
    });
    const position = siblings.length;

    const page = await this.prisma.page.create({
      data: {
        title: data.title,
        slug: data.slug,
        parentId: data.parentId,
        status: data.status,
        position,
        createdBy: data.createdBy,
      },
    });

    await this.auditService.log({
      userId: data.createdBy,
      action: "PAGE_CREATED",
      entityType: "page",
      entityId: page.id,
      metadata: { title: page.title, slug: page.slug, status: page.status },
    });

    return page;
  }

  async updatePage(pageId: string, data: any, userId: string) {
    if (data.slug) {
      const existing = await this.prisma.page.findUnique({
        where: { slug: data.slug },
      });
      if (existing && existing.id !== pageId) {
        throw new ConflictException(`Slug "${data.slug}" is already in use`);
      }
    }

    const page = await this.prisma.page.update({ where: { id: pageId }, data });

    await this.auditService.log({
      userId,
      action: "PAGE_UPDATED",
      entityType: "page",
      entityId: pageId,
      metadata: data,
    });

    return page;
  }

  async deletePage(pageId: string, userId: string) {
    try {
      const page = await this.prisma.page.delete({ where: { id: pageId } });

      await this.auditService.log({
        userId,
        action: "PAGE_DELETED",
        entityType: "page",
        entityId: pageId,
        metadata: { title: page.title, slug: page.slug },
      });

      return page;
    } catch (e: any) {
      if (e?.code === "P2025")
        throw new NotFoundException("Page not found or already deleted");
      throw e;
    }
  }

  async getPageRoles(pageId: string) {
    return this.prisma.pageRole.findMany({
      where: { pageId },
      include: { role: true },
    });
  }

  async setPageRoles(pageId: string, roleIds: string[], userId: string) {
    await this.prisma.$transaction([
      this.prisma.pageRole.deleteMany({ where: { pageId } }),
      this.prisma.pageRole.createMany({
        data: roleIds.map((roleId) => ({ pageId, roleId })),
      }),
    ]);

    await this.auditService.log({
      userId,
      action: "PAGE_ROLES_UPDATED",
      entityType: "page",
      entityId: pageId,
      metadata: { roleIds },
    });

    return this.getPageRoles(pageId);
  }
}
