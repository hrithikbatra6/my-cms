import { RichTextForm } from '../RichTextForm'
import { ImageModuleForm } from './ImageModuleForm'
import { AnnouncementForm } from './AnnouncementForm'

export const formRegistry: Record<string, React.ComponentType<any>> = {
  RichText:     RichTextForm,
  Image:        ImageModuleForm,
  Announcement: AnnouncementForm,
}

export const moduleTypeLabels: Record<string, string> = {
  RichText:     'Rich Text',
  Breadcrumb:   'Breadcrumb',
  Image:        'Image',
  Announcement: 'Announcement',
  Helpdesk:     'Helpdesk',
}

export const noConfigModules = ['Breadcrumb', 'Helpdesk']