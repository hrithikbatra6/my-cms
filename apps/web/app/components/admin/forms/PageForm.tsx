'use client'

import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface PageFormProps {
  mode: 'create' | 'edit'
  defaultValues?: {
    title?: string
    slug?: string
    parentId?: string | null
    status?: 'DRAFT' | 'PUBLISHED'
  }
  availableParents: { id: string; title: string; slug: string }[]
  onSubmit: (data: {
    title: string
    slug: string
    parentId: string | null
    parentSlug: string | null
    status: 'DRAFT' | 'PUBLISHED'
  }) => void
  isLoading?: boolean
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function PageForm({
  mode,
  defaultValues,
  availableParents,
  onSubmit,
  isLoading,
}: PageFormProps) {
  const [title, setTitle] = useState(defaultValues?.title || '')
  const [slug, setSlug] = useState(defaultValues?.slug || '')
  const [parentId, setParentId] = useState(defaultValues?.parentId || '')
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>(
    defaultValues?.status || 'DRAFT'
  )
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)

  function handleTitleChange(val: string) {
    setTitle(val)
    // Auto-generate slug from title unless admin has manually edited it
    if (!slugManuallyEdited) {
      const parent = availableParents.find(p => p.id === parentId)
      const base = slugify(val)
      setSlug(parent ? `${parent.slug}/${base}` : base)
    }
  }

  function handleParentChange(newParentId: string) {
    setParentId(newParentId)
    // Re-generate slug when parent changes if not manually edited
    if (!slugManuallyEdited && title) {
      const parent = availableParents.find(p => p.id === newParentId)
      const base = slugify(title)
      setSlug(parent ? `${parent.slug}/${base}` : base)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parent = availableParents.find(p => p.id === parentId)
    onSubmit({
      title,
      slug,
      parentId: parentId || null,
      parentSlug: parent?.slug || null,
      status,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={e => handleTitleChange(e.target.value)}
          placeholder="Page title"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={slug}
          onChange={e => {
            setSlug(e.target.value)
            setSlugManuallyEdited(true)
          }}
          placeholder="page-slug"
          required
        />
        <p className="text-xs text-gray-400">
          URL: /p/{slug || '...'}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent">Parent Page</Label>
        <select
          id="parent"
          value={parentId}
          onChange={e => handleParentChange(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white text-black"
        >
          <option value="">None (root page)</option>
          {availableParents.map(page => (
            <option key={page.id} value={page.id}>
              {page.title} ({page.slug})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex gap-3">
          {(['DRAFT', 'PUBLISHED'] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`flex-1 py-2 text-sm rounded border-2 transition-colors ${
                status === s
                  ? s === 'PUBLISHED'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-400 bg-gray-50 text-gray-700'
                  : 'border-gray-200 text-gray-400 hover:border-gray-300'
              }`}
            >
              {s === 'DRAFT' ? 'Draft' : 'Published'}
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading
          ? 'Saving...'
          : mode === 'create'
          ? 'Create Page'
          : 'Save Changes'}
      </Button>
    </form>
  )
}