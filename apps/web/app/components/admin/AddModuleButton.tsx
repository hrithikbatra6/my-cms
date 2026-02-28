'use client'

import { useState } from 'react'
import { ModuleDrawer } from './ModuleDrawer'

export function AddModuleButton({
  pageId,
  pageSlug,
  position,
}: {
  pageId: string
  pageSlug: string
  position: number
}) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-gray-400 text-sm hover:border-blue-400 hover:text-blue-500 transition-colors"
      >
        + Add Module
      </button>

      <ModuleDrawer
        isOpen={open}
        onClose={() => setOpen(false)}
        mode="add"
        pageId={pageId}
        pageSlug={pageSlug}
        position={position}
      />
    </>
  )
}