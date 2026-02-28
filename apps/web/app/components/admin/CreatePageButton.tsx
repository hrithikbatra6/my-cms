'use client'

import { useState } from 'react'
import { PageDrawer } from './forms/PageDrawer'

interface CreatePageButtonProps {
  availableParents: { id: string; title: string; slug: string }[]
}

export function CreatePageButton({ availableParents }: CreatePageButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full text-left text-sm text-gray-400 hover:text-white transition-colors py-1"
      >
        + New Page
      </button>

      <PageDrawer
        isOpen={open}
        onClose={() => setOpen(false)}
        mode="create"
        availableParents={availableParents}
      />
    </>
  )
}