/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { PageDrawer } from './forms/PageDrawer'

interface Role {
  id: string
  name: string
}

interface Page {
  id: string
  title: string
  slug: string
  status: 'DRAFT' | 'PUBLISHED'
  parentId: string | null
  modules: any[]
}

interface PageSettingsButtonProps {
  page: Page
  availableParents: { id: string; title: string; slug: string }[]
  allRoles: Role[]
  currentPageRoles: string[]
}

export function PageSettingsButton({
  page,
  availableParents,
  allRoles,
  currentPageRoles,
}: PageSettingsButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
      >
        ⚙ Page Settings
      </button>

      <PageDrawer
        isOpen={open}
        onClose={() => setOpen(false)}
        mode="edit"
        availableParents={availableParents}
        allRoles={allRoles}
        currentPageRoles={currentPageRoles}
        pageId={page.id}
        currentSlug={page.slug}
        defaultValues={{
          title: page.title,
          slug: page.slug,
          parentId: page.parentId,
          status: page.status,
        }}
      />
    </>
  )
}