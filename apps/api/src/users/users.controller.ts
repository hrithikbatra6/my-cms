/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { RolesGuard } from "../auth/roles/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(AuthGuard("jwt"), RolesGuard)
@Roles("admin")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  createUser(@Body() body: any, @Request() req) {
    return this.usersService.createUser({
      email: body.email,
      name: body.name,
      password: body.password,
      roleIds: body.roleIds || [],
      actorId: req.user.id,
    });
  }

  @Patch(":id/roles")
  updateRoles(@Param("id") id: string, @Body() body: any, @Request() req) {
    return this.usersService.updateUserRoles(id, body.roleIds, req.user.id);
  }

  @Delete(":id")
  deleteUser(@Param("id") id: string, @Request() req) {
    return this.usersService.deleteUser(id, req.user.id);
  }
}