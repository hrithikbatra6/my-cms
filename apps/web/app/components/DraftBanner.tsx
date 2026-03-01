'use client'

import { useTransition } from 'react'
import { updatePage } from '@/app/actions/pageActions'

interface DraftBannerProps {
  pageId: string
  pageSlug: string
  currentSlug: string
}

export function DraftBanner({ pageId, pageSlug, currentSlug }: DraftBannerProps) {
  const [isPending, startTransition] = useTransition()

  function handlePublish() {
    startTransition(async () => {
      await updatePage(pageId, currentSlug, { status: 'PUBLISHED' })
    })
  }

  return (
    <div className="bg-yellow-400 text-yellow-900 px-6 py-2 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold uppercase tracking-wide">Draft</span>
        <span className="text-sm">
          This page is not published — only admins can see it.
        </span>
      </div>
      <button
        onClick={handlePublish}
        disabled={isPending}
        className="text-xs px-3 py-1.5 bg-yellow-900 text-yellow-100 rounded hover:bg-yellow-800 transition-colors disabled:opacity-50 font-medium"
      >
        {isPending ? 'Publishing...' : 'Publish Now'}
      </button>
    </div>
  )
}