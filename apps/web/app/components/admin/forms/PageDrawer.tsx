'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { PageForm } from './PageForm'
import { createPage, updatePage, deletePage, setPageRoles } from '@/app/actions/pageActions'

interface Role {
  id: string
  name: string
}

interface PageDrawerProps {
  isOpen: boolean
  onClose: () => void
  mode: 'create' | 'edit'
  availableParents: { id: string; title: string; slug: string }[]
  allRoles?: Role[]
  currentPageRoles?: string[]
  pageId?: string
  currentSlug?: string
  defaultValues?: {
    title?: string
    slug?: string
    parentId?: string | null
    status?: 'DRAFT' | 'PUBLISHED'
  }
}

export function PageDrawer({
  isOpen,
  onClose,
  mode,
  availableParents,
  allRoles = [],
  currentPageRoles = [],
  pageId,
  currentSlug,
  defaultValues,
}: PageDrawerProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSavingRoles, setIsSavingRoles] = useState(false)
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(currentPageRoles)
  const [error, setError] = useState('')

  function toggleRole(roleId: string) {
    setSelectedRoleIds(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    )
  }

  async function handleSubmit(data: any) {
    setIsLoading(true)
    setError('')
    try {
      if (mode === 'create') {
        const result = await createPage(data)
        setIsLoading(false)
        onClose()
        router.push(`/p/${result.slug}`)
      } else if (pageId && currentSlug) {
        const result = await updatePage(pageId, currentSlug, data)
        setIsLoading(false)
        onClose()
        router.push(`/p/${result.slug}`)
      }
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
      setIsLoading(false)
    }
  }

  async function handleSaveRoles() {
    if (!pageId || !currentSlug) return
    setIsSavingRoles(true)
    setError('')
    try {
      await setPageRoles(pageId, currentSlug, selectedRoleIds)
      setIsSavingRoles(false)
    } catch (e: any) {
      setError(e?.message || 'Failed to save roles')
      setIsSavingRoles(false)
    }
  }

  async function handleDelete() {
    if (!pageId || !currentSlug) return
    if (!confirm('Delete this page? All modules on this page will also be deleted. This cannot be undone.')) return
    setIsDeleting(true)
    try {
      await deletePage(pageId, currentSlug)
      onClose()
      router.push('/p/home')
    } catch (e: any) {
      setError(e?.message || 'Failed to delete page')
      setIsDeleting(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-100 sm:w-135 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {mode === 'create' ? 'Create New Page' : 'Page Settings'}
          </SheetTitle>
        </SheetHeader>

        <div className="px-5 mt-6 space-y-6">
          {/* Page metadata form */}
          <PageForm
            mode={mode}
            defaultValues={defaultValues}
            availableParents={availableParents}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />

          {/* Role restrictions — edit mode only */}
          {mode === 'edit' && allRoles.length > 0 && (
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Access Restrictions</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  If no roles selected, page is visible to all authenticated users.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {allRoles.map(role => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => toggleRole(role.id)}
                    className={`px-3 py-1 text-xs rounded-full border transition-colors font-mono ${
                      selectedRoleIds.includes(role.id)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {role.name}
                  </button>
                ))}
              </div>
              <button
                onClick={handleSaveRoles}
                disabled={isSavingRoles}
                className="w-full py-2 text-sm bg-gray-800 text-white rounded hover:bg-gray-900 disabled:opacity-50 transition-colors"
              >
                {isSavingRoles ? 'Saving...' : 'Save Access Restrictions'}
              </button>
            </div>
          )}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          {/* Delete — edit mode only */}
          {mode === 'edit' && (
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="w-full py-2 text-sm text-red-600 border border-red-200 rounded hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete This Page'}
              </button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}