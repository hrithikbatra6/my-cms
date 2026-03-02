import { RichTextModule } from './RichTextModule'
import { BreadcrumbModule } from '../BreadcrumbModule'
import { ImageModule } from './ImageModule'
import { AnnouncementModule } from './AnnouncementModule'
import { HelpdeskModule } from './HelpdeskModule'

export const moduleRegistry: Record<string, React.ComponentType<any>> = {
  RichText: RichTextModule,
  Breadcrumb: BreadcrumbModule,
  Image: ImageModule,
  Announcement: AnnouncementModule,
  Helpdesk: HelpdeskModule,
}