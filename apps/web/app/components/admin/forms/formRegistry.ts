import { RichTextForm } from '../RichTextForm'
import { ImageModuleForm } from './ImageModuleForm'

export const formRegistry: Record<string, React.ComponentType<any>> = {
  RichText: RichTextForm,
  Image: ImageModuleForm,
}

export const moduleTypeLabels: Record<string, string> = {
  RichText: 'Rich Text',
  Breadcrumb: 'Breadcrumb',
  Image: 'Image',
}

export const noConfigModules = ['Breadcrumb']