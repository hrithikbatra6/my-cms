import { Controller, Get, Post, Patch, Delete,
  Param, Body, Query, UseGuards, Request 
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { HelpdeskService } from './helpdesk.service'

@Controller('helpdesk')
@UseGuards(AuthGuard('jwt'))
export class HelpdeskController {
  constructor(private helpdeskService: HelpdeskService) {}

  // ── Config (admin only) ──────────────────────────────────

  @Get('types')
  getTypes() {
    return this.helpdeskService.getTicketTypes()
  }

  @Post('types')
  @UseGuards(RolesGuard)
  @Roles('admin')
  createType(@Body() body: { name: string }) {
    return this.helpdeskService.createTicketType(body.name)
  }

  @Delete('types/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  deleteType(@Param('id') id: string) {
    return this.helpdeskService.deleteTicketType(id)
  }

  @Get('departments')
  getDepartments() {
    return this.helpdeskService.getTicketDepartments()
  }

  @Post('departments')
  @UseGuards(RolesGuard)
  @Roles('admin')
  createDepartment(@Body() body: { name: string }) {
    return this.helpdeskService.createTicketDepartment(body.name)
  }

  @Delete('departments/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  deleteDepartment(@Param('id') id: string) {
    return this.helpdeskService.deleteTicketDepartment(id)
  }

  @Get('it-staff')
  getITStaff() {
    return this.helpdeskService.getITStaff()
  }

  // ── Tickets (all authenticated) ──────────────────────────

  @Get()
  findAll(@Request() req, @Query() query: any) {
    return this.helpdeskService.findAll(req.user.roles, {
      status:       query.status,
      typeId:       query.typeId,
      departmentId: query.departmentId,
      assignedToId: query.assignedToId,
      priority:     query.priority,
      page:         query.page ? parseInt(query.page) : 1,
    })
  }

  @Get('search')
  search(@Request() req, @Query('q') q: string, @Query('page') page?: string) {
    return this.helpdeskService.search(
      q || '',
      req.user.roles,
      {
        page: page ? parseInt(page) : 1,  // ← wrap in filters object
      }
    )
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.helpdeskService.findOne(id, req.user.roles)
  }

  @Post()
  createTicket(@Body() body: any, @Request() req) {
    return this.helpdeskService.createTicket(
      {
        typeId:            body.typeId,
        departmentId:      body.departmentId,
        serviceLocation:   body.serviceLocation,
        additionalUserIds: body.additionalUserIds || [],
        priority:          body.priority,
        computerName:      body.computerName,
        message:           body.message,
        privateMessage:    body.privateMessage,
      },
      req.user.id,
    )
  }

  // ── IT Staff routes ──────────────────────────────────────

  @Patch(':id')
  updateTicket(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req,
  ) {
    return this.helpdeskService.updateTicket(id, body, req.user.roles)
  }

  @Patch(':id/assign')
  assignTicket(
    @Param('id') id: string,
    @Body() body: { assignedToId: string },
    @Request() req,
  ) {
    return this.helpdeskService.assignTicket(
      id,
      body.assignedToId,
      req.user.roles,
    )
  }

  @Post(':id/accept')
  acceptAs(
    @Param('id') id: string,
    @Body() body: { acceptType: 'User' | 'Infrastructure' | 'Project' | 'External' },
    @Request() req,
  ) {
    return this.helpdeskService.acceptAs(
      id,
      body.acceptType,
      req.user.id,
      req.user.roles,
    )
  }

  // ── Events ───────────────────────────────────────────────

  @Post(':id/events')
  addEvent(
    @Param('id') ticketId: string,
    @Body() body: any,
    @Request() req,
  ) {
    return this.helpdeskService.addEvent(
      ticketId,
      {
        description: body.description,
        status:      body.status,
        minutes:     body.minutes || 0,
        userId:      body.userId || req.user.id,
      },
      req.user.roles,
    )
  }

  @Patch('events/:eventId')
  updateEvent(
    @Param('eventId') eventId: string,
    @Body() body: any,
    @Request() req,
  ) {
    return this.helpdeskService.updateEvent(eventId, body, req.user.roles)
  }

  @Delete('events/:eventId')
  deleteEvent(
    @Param('eventId') eventId: string,
    @Request() req,
  ) {
    return this.helpdeskService.deleteEvent(eventId, req.user.roles)
  }
}