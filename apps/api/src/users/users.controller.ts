import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { UsersService } from './users.service'

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll()
  }

  @Post()
  createUser(@Body() body: any) {
    return this.usersService.createUser({
      email: body.email,
      name: body.name,
      password: body.password,
      roleIds: body.roleIds || [],
    })
  }

  @Patch(':id/roles')
  updateRoles(@Param('id') id: string, @Body() body: any) {
    return this.usersService.updateUserRoles(id, body.roleIds)
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id)
  }
}