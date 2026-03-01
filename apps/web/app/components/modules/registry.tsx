import { RichTextModule } from './RichTextModule'
import { BreadcrumbModule } from '../BreadcrumbModule'
import { ImageModule } from './ImageModule'

export const moduleRegistry: Record<string, React.ComponentType<any>> = {
  RichText: RichTextModule,
  Breadcrumb: BreadcrumbModule,
  Image: ImageModule,
}