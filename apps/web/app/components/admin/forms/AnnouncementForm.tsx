'use client'

import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface AnnouncementFormProps {
  defaultValues?: {
    title?: string
    message?: string
    type?: 'info' | 'warning' | 'success' | 'error'
    link?: string
    linkText?: string
  }
  onSubmit: (config: any) => void
  isLoading?: boolean
}

const TYPE_OPTIONS = [
  { value: 'info',    label: 'ℹ Info',    color: 'border-blue-400 bg-blue-50 text-blue-700' },
  { value: 'warning', label: '⚠ Warning', color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
  { value: 'success', label: '✓ Success', color: 'border-green-400 bg-green-50 text-green-700' },
  { value: 'error',   label: '✕ Error',   color: 'border-red-400 bg-red-50 text-red-700' },
]

export function AnnouncementForm({
  defaultValues,
  onSubmit,
  isLoading,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(defaultValues?.title || '')
  const [message, setMessage] = useState(defaultValues?.message || '')
  const [type, setType] = useState<'info' | 'warning' | 'success' | 'error'>(
    defaultValues?.type || 'info'
  )
  const [link, setLink] = useState(defaultValues?.link || '')
  const [linkText, setLinkText] = useState(defaultValues?.linkText || '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({
      title,
      message,
      type,
      link: link || undefined,
      linkText: linkText || undefined,
    })
  }

  // Live preview
  const previewStyles: Record<string, string> = {
    info:    'bg-blue-50 border-blue-200 border-l-blue-500 text-blue-900',
    warning: 'bg-yellow-50 border-yellow-200 border-l-yellow-500 text-yellow-900',
    success: 'bg-green-50 border-green-200 border-l-green-500 text-green-900',
    error:   'bg-red-50 border-red-200 border-l-red-500 text-red-900',
  }
  const previewIcons: Record<string, string> = {
    info: 'ℹ', warning: '⚠', success: '✓', error: '✕'
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Type picker */}
      <div className="space-y-2">
        <Label>Type</Label>
        <div className="grid grid-cols-2 gap-2">
          {TYPE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setType(opt.value as any)}
              className={`py-2 text-xs rounded border-2 font-medium transition-colors ${
                type === opt.value
                  ? opt.color + ' border-current'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="ann-title">Title</Label>
        <Input
          id="ann-title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Announcement title"
          required
        />
      </div>

      {/* Message */}
      <div className="space-y-2">
        <Label htmlFor="ann-message">Message</Label>
        <textarea
          id="ann-message"
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Announcement message"
          rows={3}
          required
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Optional link */}
      <div className="space-y-2">
        <Label htmlFor="ann-link">Link (optional)</Label>
        <Input
          id="ann-link"
          value={link}
          onChange={e => setLink(e.target.value)}
          placeholder="/p/departments/hr"
        />
      </div>

      {link && (
        <div className="space-y-2">
          <Label htmlFor="ann-link-text">Link Text</Label>
          <Input
            id="ann-link-text"
            value={linkText}
            onChange={e => setLinkText(e.target.value)}
            placeholder="Learn more"
          />
        </div>
      )}

      {/* Live preview */}
      {(title || message) && (
        <div className="space-y-2">
          <Label>Preview</Label>
          <div className={`border border-l-4 rounded-lg px-4 py-3 ${previewStyles[type]}`}>
            <div className="flex items-start gap-2">
              <span className="text-base shrink-0">{previewIcons[type]}</span>
              <div>
                {title && <p className="font-semibold text-sm">{title}</p>}
                {message && <p className="text-sm mt-0.5 opacity-80">{message}</p>}
                {link && (
                  <p className="text-xs mt-1 underline opacity-70">
                    {linkText || 'Learn more'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : 'Save Module'}
      </Button>
    </form>
  )
}