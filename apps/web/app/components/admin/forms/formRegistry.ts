/* eslint-disable @typescript-eslint/no-explicit-any */
import { RichTextForm } from '../RichTextForm'

// Maps module type → its config form component
export const formRegistry: Record<string, React.ComponentType<any>> = {
  RichText: RichTextForm,
}

// Human-readable labels for the Add Module picker
export const moduleTypeLabels: Record<string, string> = {
  RichText: 'Rich Text',
  Breadcrumb: 'Breadcrumb',
}

// Module types that don't need a config form (auto-configured)
export const noConfigModules = ['Breadcrumb']