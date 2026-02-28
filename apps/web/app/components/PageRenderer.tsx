/* eslint-disable @typescript-eslint/no-explicit-any */
import { BreadcrumbItem } from '@cms/shared-types'
import { moduleRegistry } from './modules/registry'
import { AdminModuleWrapper } from './admin/AdminModuleWrapper'
import { AddModuleButton } from './admin/AddModuleButton'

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

interface PageRendererProps {
  page: Page
  isAdmin: boolean
}

export function PageRenderer({ page, isAdmin }: PageRendererProps) {
  return (
    <div>
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{page.title}</h1>
        {isAdmin && (
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
            Admin Mode
          </span>
        )}
      </div>

      <div className="space-y-4 p-6">
        {page.modules.map((module, index) => {
          const ModuleComponent = moduleRegistry[module.moduleType]

          if (!ModuleComponent) {
            console.warn(`No component found for module type: ${module.moduleType}`)
            return null
          }

          const rendered = (
            <ModuleComponent
              config={module.config}
              breadcrumbs={page.breadcrumbs}
            />
          )

          // Admin sees module wrapped with edit controls
          // Regular users see the bare module
          if (isAdmin) {
            return (
              <AdminModuleWrapper
                key={module.id}
                module={module}
                pageId={page.id}
                pageSlug={page.slug}
                index={index}
                totalModules={page.modules.length}
              >
                {rendered}
              </AdminModuleWrapper>
            )
          }

          return <div key={module.id}>{rendered}</div>
        })}

        {/* Add Module button — admin only, appears after all modules */}
        {isAdmin && (
          <AddModuleButton pageId={page.id} pageSlug={page.slug} position={page.modules.length} />
        )}
      </div>
    </div>
  )
}

// Temporary placeholder — we build these properly in Part 3.2
// function AddModuleButton({ pageId, pageSlug, position }: { pageId: string; pageSlug: string; position: number }) {
//   return (
//     <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
//       <p className="text-gray-400 text-sm">+ Add Module (coming in Part 3.2)</p>
//     </div>
//   )
// }

