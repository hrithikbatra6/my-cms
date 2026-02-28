/* eslint-disable @typescript-eslint/no-explicit-any */
import { BreadcrumbItem } from '@cms/shared-types'
import { moduleRegistry } from './modules/registry'
import { AdminModuleWrapper } from './admin/AdminModuleWrapper'
import { AddModuleButton } from './admin/AddModuleButton'
import { PageSettingsButton } from './admin/PageSettingsButton'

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
  status: 'DRAFT' | 'PUBLISHED'
  parentId: string | null
  breadcrumbs: BreadcrumbItem[]
  modules: Module[]
}

interface Role {
  id: string
  name: string
}

interface PageRendererProps {
  page: Page
  isAdmin: boolean
  availableParents: { id: string; title: string; slug: string }[]
  allRoles: Role[]
  currentPageRoles: string[]
}

export function PageRenderer({
  page,
  isAdmin,
  availableParents,
  allRoles,
  currentPageRoles,
}: PageRendererProps) {
  return (
    <div>
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{page.title}</h1>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
              Admin Mode
            </span>
            <PageSettingsButton
              page={page}
              availableParents={availableParents}
              allRoles={allRoles}
              currentPageRoles={currentPageRoles}
            />
          </div>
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

        {isAdmin && (
          <AddModuleButton
            pageId={page.id}
            pageSlug={page.slug}
            position={page.modules.length}
          />
        )}
      </div>
    </div>
  )
}