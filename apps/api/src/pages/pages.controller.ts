/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { PagesService } from './pages.service'
import { RolesGuard } from '../auth/roles/roles.guard'

@Controller('pages')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Get('tree')
  getTree(@Request() req, @Query('slug') slug?: string) {
    return this.pagesService.getPageTree(req.user.roles, slug)
  }

  @Get('*')
  getPage(@Request() req) {
    const slug = req.url.replace('/api/pages/', '').split('?')[0]
    return this.pagesService.getPageBySlug(slug, req.user.roles)
  }
}