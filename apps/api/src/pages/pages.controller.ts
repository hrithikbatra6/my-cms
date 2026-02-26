/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { PagesService } from './pages.service'
import { RolesGuard } from '../auth/roles/roles.guard'

@Controller('pages')
@UseGuards(AuthGuard('jwt'), RolesGuard)  // protect ALL routes in this controller
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Get('tree')
  getTree(@Request() req) {
    return this.pagesService.getPageTree(req.user.roles)
  }

  @Get(':slug')
  getPage(@Param('slug') slug: string, @Request() req) {
    return this.pagesService.getPageBySlug(slug, req.user.roles)
  }
}