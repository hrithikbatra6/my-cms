import { Controller, Get, Post, Body, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { RolesGuard } from "../auth/roles/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesService } from "./roles.service";

@Controller("roles")
@UseGuards(AuthGuard("jwt"), RolesGuard)
@Roles("admin")
export class RolesController {
  constructor(private rolesService: RolesService) {}

  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  @Post()
  createRole(@Body() body: any) {
    return this.rolesService.createRole(body.name);
  }
}
