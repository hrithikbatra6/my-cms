'use client'
import { BreadcrumbItem } from '@cms/shared-types'
import { moduleRegistry } from './modules/registry'
import { AdminModuleWrapper } from './admin/AdminModuleWrapper'
import { AddModuleButton } from './admin/AddModuleButton'
import { PageSettingsButton } from './admin/PageSettingsButton'
import { PageActivityPanel } from './admin/PageActivityPanel'
import { DraftBanner } from './DraftBanner'
import { useEditMode } from '../context/EditModeContext'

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
  const isDraft = page.status === 'DRAFT'
  const { editMode } = useEditMode()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Draft banner — always shown to admins regardless of edit mode */}
      {isAdmin && isDraft && (
        <DraftBanner
          pageId={page.id}
          pageSlug={page.slug}
          currentSlug={page.slug}
        />
      )}

      {/* Page header */}
      <div className={`bg-white border-b px-6 py-4 flex items-center justify-between ${
        isDraft && isAdmin ? 'opacity-75' : ''
      }`}>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{page.title}</h1>
          {isAdmin && isDraft && (
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded font-medium border border-yellow-200">
              DRAFT
            </span>
          )}
        </div>

        {/* Page settings — edit mode only */}
        {isAdmin && editMode && (
          <div className="flex items-center gap-2">
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
              Edit Mode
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

      {/* Module content */}
      <div className={`flex-1 space-y-4 p-6 ${isDraft && isAdmin ? 'opacity-80' : ''}`}>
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

          // Wrap with admin controls only when edit mode is on
          if (isAdmin && editMode) {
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

        {/* Add module button — edit mode only */}
        {isAdmin && editMode && (
          <AddModuleButton
            pageId={page.id}
            pageSlug={page.slug}
            position={page.modules.length}
          />
        )}
      </div>

      {/* Activity panel — edit mode only */}
      {isAdmin && editMode && (
        <PageActivityPanel
          pageId={page.id}
          moduleIds={page.modules.map(m => m.id)}
        />
      )}
    </div>
  )
}