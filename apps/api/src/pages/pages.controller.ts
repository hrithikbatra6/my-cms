/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Put,
  Query,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { PagesService, generateSlug } from "./pages.service";
import { RolesGuard } from "../auth/roles/roles.guard";
import { Roles } from "../auth/roles.decorator";

@Controller("pages")
@UseGuards(AuthGuard("jwt"), RolesGuard)
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Get("tree")
  getTree(@Request() req, @Query("slug") slug?: string) {
    return this.pagesService.getPageTree(req.user.roles, slug);
  }

  @Post()
  @Roles("admin")
  createPage(@Request() req, @Body() body: any) {
    const slug = body.slug || generateSlug(body.title, body.parentSlug);
    return this.pagesService.createPage({
      title: body.title,
      slug,
      parentId: body.parentId || null,
      status: body.status || "DRAFT",
      createdBy: req.user.id,
    });
  }

  @Patch(":id")
  @Roles("admin")
  updatePage(@Param("id") id: string, @Body() body: any) {
    return this.pagesService.updatePage(id, {
      title: body.title,
      slug: body.slug,
      parentId: body.parentId,
      status: body.status,
    });
  }

  @Delete(":id")
  @Roles("admin")
  deletePage(@Param("id") id: string) {
    return this.pagesService.deletePage(id);
  }

  @Post(":pageId/modules")
  @Roles("admin")
  addModule(@Param("pageId") pageId: string, @Body() body: any) {
    return this.pagesService.addModule(
      pageId,
      body.moduleType,
      body.config,
      body.position,
    );
  }

  @Patch(":pageId/modules/reorder")
  @Roles("admin")
  reorderModules(@Param("pageId") pageId: string, @Body() body: any) {
    return this.pagesService.reorderModule(
      pageId,
      body.moduleId,
      body.direction,
    );
  }

  @Get(":pageId/roles")
  @Roles("admin")
  getPageRoles(@Param("pageId") pageId: string) {
    return this.pagesService.getPageRoles(pageId);
  }

  @Put(":pageId/roles")
  @Roles("admin")
  setPageRoles(@Param("pageId") pageId: string, @Body() body: any) {
    return this.pagesService.setPageRoles(pageId, body.roleIds);
  }

  @Get("*")
  getPage(@Request() req) {
    const slug = req.url.replace("/api/pages/", "").split("?")[0];
    return this.pagesService.getPageBySlug(slug, req.user.roles);
  }
}
