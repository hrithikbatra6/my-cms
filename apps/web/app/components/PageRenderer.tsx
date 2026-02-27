/* eslint-disable @typescript-eslint/no-explicit-any */
import { moduleRegistry } from './modules/registry'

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
  modules: Module[]
}

export function PageRenderer({ page }: { page: Page }) {
  return (
    <div>
      <h1 className="text-3xl font-bold p-4">{page.title}</h1>
      <div className="space-y-4">
        {page.modules.map(module => {
          // Look up the component for this module type
          const ModuleComponent = moduleRegistry[module.moduleType]

          // If no component found for this type, skip it gracefully
          if (!ModuleComponent) {
            console.warn(`No component found for module type: ${module.moduleType}`)
            return null
          }

          return (
            <div key={module.id}>
              <ModuleComponent config={module.config} />
            </div>
          )
        })}
      </div>
    </div>
  )
}