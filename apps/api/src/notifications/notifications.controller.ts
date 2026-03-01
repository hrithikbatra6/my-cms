import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, Request
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { NotificationsService } from './notifications.service'

@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  // All authenticated users — get their notifications
  @Get()
  findForUser(@Request() req) {
    return this.notificationsService.findForUser(req.user.id, req.user.roles)
  }

  // All authenticated users — get unread count
  @Get('unread-count')
  getUnreadCount(@Request() req) {
    return this.notificationsService.getUnreadCount(req.user.id, req.user.roles)
  }

  // All authenticated users — mark one as read
  @Patch(':id/read')
  markRead(@Param('id') id: string, @Request() req) {
    return this.notificationsService.markRead(id, req.user.id)
  }

  // All authenticated users — mark all as read
  @Patch('mark-all-read')
  markAllRead(@Request() req) {
    return this.notificationsService.markAllRead(req.user.id, req.user.roles)
  }

  // Admin only — create notification
  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  create(@Body() body: any, @Request() req) {
    return this.notificationsService.create({
      title: body.title,
      message: body.message,
      type: body.type || 'info',
      link: body.link,
      roleIds: body.roleIds || [],
      createdBy: req.user.id,
    })
  }

  // Admin only — list all notifications (management view)
  @Get('all')
  @UseGuards(RolesGuard)
  @Roles('admin')
  findAll() {
    return this.notificationsService.findAll()
  }

  // Admin only — delete notification
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  delete(@Param('id') id: string) {
    return this.notificationsService.deleteNotification(id)
  }
}