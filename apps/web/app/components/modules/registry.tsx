import { RichTextModule } from './RichTextModule'
import { BreadcrumbModule } from '../BreadcrumbModule'
import { ImageModule } from './ImageModule'
import { AnnouncementModule } from './AnnouncementModule'

export const moduleRegistry: Record<string, React.ComponentType<any>> = {
  RichText: RichTextModule,
  Breadcrumb: BreadcrumbModule,
  Image: ImageModule,
  Announcement: AnnouncementModule,
}