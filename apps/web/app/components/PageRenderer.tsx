/* eslint-disable @typescript-eslint/no-explicit-any */
import { moduleRegistry } from './modules/registry'
import { BreadcrumbItem } from '@cms/shared-types'

interface Module {
  id: string
  moduleType: string
  position: number
  config: any
}

interface Page {
  id: string
  title: string
  slug: string
  breadcrumbs: BreadcrumbItem[]
  modules: Module[]
}

export function PageRenderer({ page }: { page: Page }) {
  return (
    <div>
      <div className="bg-white border-b px-6 py-4">
        <h1 className="text-2xl font-bold text-gray-900">{page.title}</h1>
      </div>
      <div className="space-y-4 p-6">
        {page.modules.map(module => {
          const ModuleComponent = moduleRegistry[module.moduleType]

          if (!ModuleComponent) {
            console.warn(`No component found for module type: ${module.moduleType}`)
            return null
          }

          return (
            <div key={module.id}>
              <ModuleComponent
                config={module.config}
                breadcrumbs={page.breadcrumbs}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}