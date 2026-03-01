'use client'

import { useState, useEffect, useTransition } from 'react'
import { fetchEntityAuditLog } from '@/app/actions/auditActions'

interface AuditEntry {
  id: string
  action: string
  entityType: string
  entityId: string
  metadata: any
  createdAt: string
  user: {
    id: string
    name: string
    email: string
  }
}

const ACTION_LABELS: Record<string, string> = {
  PAGE_CREATED:       'Created this page',
  PAGE_UPDATED:       'Updated page settings',
  PAGE_DELETED:       'Deleted page',
  PAGE_ROLES_UPDATED: 'Updated access restrictions',
  MODULE_CREATED:     'Added module',
  MODULE_UPDATED:     'Edited module',
  MODULE_DELETED:     'Removed module',
  MODULE_REORDERED:   'Reordered modules',
}

const ACTION_ICONS: Record<string, string> = {
  PAGE_CREATED:       '✦',
  PAGE_UPDATED:       '✎',
  PAGE_DELETED:       '✕',
  PAGE_ROLES_UPDATED: '⚿',
  MODULE_CREATED:     '+',
  MODULE_UPDATED:     '✎',
  MODULE_DELETED:     '✕',
  MODULE_REORDERED:   '⇅',
}

const ACTION_COLORS: Record<string, string> = {
  PAGE_CREATED:       'text-green-600',
  PAGE_UPDATED:       'text-blue-600',
  PAGE_DELETED:       'text-red-600',
  PAGE_ROLES_UPDATED: 'text-purple-600',
  MODULE_CREATED:     'text-green-600',
  MODULE_UPDATED:     'text-blue-600',
  MODULE_DELETED:     'text-red-600',
  MODULE_REORDERED:   'text-gray-500',
}

function timeAgo(iso: string) {
  const now = new Date()
  const then = new Date(iso)
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000)

  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`

  return then.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

interface PageActivityPanelProps {
  pageId: string
  moduleIds: string[]
}

export function PageActivityPanel({ pageId, moduleIds }: PageActivityPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [, startTransition] = useTransition()

  // Fetch entries when panel opens
  useEffect(() => {
    if (!isOpen) return
    setIsLoading(true)

    async function load() {
      // Fetch page-level entries and all module entries in parallel
      const [pageEntries, ...moduleEntries] = await Promise.all([
        fetchEntityAuditLog('page', pageId),
        ...moduleIds.map(id => fetchEntityAuditLog('module', id)),
      ])

      // Merge and sort all entries by date descending
      const all = [
        ...pageEntries,
        ...moduleEntries.flat(),
      ].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )

      // Deduplicate by id
      const seen = new Set<string>()
      const deduped = all.filter(e => {
        if (seen.has(e.id)) return false
        seen.add(e.id)
        return true
      })

      setEntries(deduped)
      setIsLoading(false)
    }

    startTransition(() => { load() })
  }, [isOpen, moduleIds, pageId])

  return (
    <div className="border-t border-gray-200 bg-white">
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-3 flex items-center justify-between text-sm text-gray-500 hover:bg-gray-50 transition-colors"
      >
        <span className="flex items-center gap-2">
          <span>⏱</span>
          <span className="font-medium">Page Activity</span>
          {entries.length > 0 && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {entries.length}
            </span>
          )}
        </span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>

      {/* Activity feed */}
      {isOpen && (
        <div className="px-6 pb-6">
          {isLoading && (
            <div className="py-8 text-center text-gray-400 text-sm">
              Loading activity...
            </div>
          )}

          {!isLoading && entries.length === 0 && (
            <div className="py-8 text-center text-gray-400 text-sm">
              No activity recorded for this page yet.
            </div>
          )}

          {!isLoading && entries.length > 0 && (
            <div className="relative">
              {/* Vertical timeline line */}
              <div className="absolute left-4 top-2 bottom-2 w-px bg-gray-200" />

              <div className="space-y-4">
                {entries.map(entry => (
                  <div key={entry.id} className="flex items-start gap-4 relative">
                    {/* Icon dot on timeline */}
                    <div className={`relative z-10 w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center text-xs flex-shrink-0 ${
                      ACTION_COLORS[entry.action] || 'text-gray-400'
                    }`}>
                      {ACTION_ICONS[entry.action] || '·'}
                    </div>

                    {/* Entry content */}
                    <div className="flex-1 min-w-0 pt-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{entry.user.name}</span>
                          {' '}
                          <span className="text-gray-600">
                            {ACTION_LABELS[entry.action] || entry.action.toLowerCase().replace(/_/g, ' ')}
                          </span>
                        </p>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {timeAgo(entry.createdAt)}
                        </span>
                      </div>

                      {/* Metadata summary */}
                      {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                          {entry.action === 'MODULE_CREATED' && entry.metadata.moduleType &&
                            `${entry.metadata.moduleType} at position ${entry.metadata.position}`}
                          {entry.action === 'MODULE_UPDATED' && 'Config updated'}
                          {entry.action === 'MODULE_DELETED' && entry.metadata.moduleType &&
                            `${entry.metadata.moduleType} removed`}
                          {entry.action === 'MODULE_REORDERED' && entry.metadata.direction &&
                            `Moved ${entry.metadata.direction}`}
                          {entry.action === 'PAGE_UPDATED' &&
                            Object.keys(entry.metadata).join(', ') + ' changed'}
                          {entry.action === 'PAGE_ROLES_UPDATED' &&
                            (entry.metadata.roleIds?.length
                              ? `Restricted to ${entry.metadata.roleIds.length} role(s)`
                              : 'Restrictions removed')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}