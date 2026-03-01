import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { AnalyticsService } from './analytics.service'

@Controller('analytics')
@UseGuards(AuthGuard('jwt'))
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  // All authenticated users — record a page view
  @Post('view')
  recordView(@Body() body: any, @Request() req) {
    return this.analyticsService.recordView(body.pageId, req.user.id)
  }

  // Admin only — analytics data
  @Get('top-pages')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getTopPages(
    @Query('limit') limit?: string,
    @Query('days') days?: string,
  ) {
    return this.analyticsService.getTopPages(
      limit ? parseInt(limit) : 10,
      days ? parseInt(days) : 30,
    )
  }

  @Get('views-over-time')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getViewsOverTime(@Query('days') days?: string) {
    return this.analyticsService.getViewsOverTime(days ? parseInt(days) : 30)
  }

  @Get('active-users')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getMostActiveUsers(
    @Query('limit') limit?: string,
    @Query('days') days?: string,
  ) {
    return this.analyticsService.getMostActiveUsers(
      limit ? parseInt(limit) : 10,
      days ? parseInt(days) : 30,
    )
  }

  @Get('summary')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getSummaryStats() {
    return this.analyticsService.getSummaryStats()
  }

  @Get('content-growth')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getContentGrowth(@Query('days') days?: string) {
    return this.analyticsService.getContentGrowth(days ? parseInt(days) : 30)
  }
}