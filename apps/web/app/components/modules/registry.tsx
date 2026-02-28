/* eslint-disable @typescript-eslint/no-explicit-any */
import { RichTextModule } from './RichTextModule'
import { BreadcrumbModule } from '../BreadcrumbModule'

export const moduleRegistry: Record<string, React.ComponentType<{ config: any; breadcrumbs?: any[] }>> = {
  RichText: RichTextModule,
  Breadcrumb: BreadcrumbModule,
}