'use client'

import { useState, useMemo } from 'react'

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

interface User {
  id: string
  name: string
  email: string
}

interface AuditLogTableProps {
  entries: AuditEntry[]
  users: User[]
}

const ACTION_COLORS: Record<string, string> = {
  PAGE_CREATED:       'bg-green-100 text-green-700',
  PAGE_UPDATED:       'bg-blue-100 text-blue-700',
  PAGE_DELETED:       'bg-red-100 text-red-700',
  PAGE_ROLES_UPDATED: 'bg-purple-100 text-purple-700',
  MODULE_CREATED:     'bg-green-100 text-green-700',
  MODULE_UPDATED:     'bg-blue-100 text-blue-700',
  MODULE_DELETED:     'bg-red-100 text-red-700',
  MODULE_REORDERED:   'bg-gray-100 text-gray-700',
  USER_CREATED:       'bg-green-100 text-green-700',
  USER_DELETED:       'bg-red-100 text-red-700',
  USER_ROLES_UPDATED: 'bg-purple-100 text-purple-700',
  ROLE_CREATED:       'bg-yellow-100 text-yellow-700',
}

const ACTION_LABELS: Record<string, string> = {
  PAGE_CREATED:       'Page Created',
  PAGE_UPDATED:       'Page Updated',
  PAGE_DELETED:       'Page Deleted',
  PAGE_ROLES_UPDATED: 'Page Roles Updated',
  MODULE_CREATED:     'Module Added',
  MODULE_UPDATED:     'Module Edited',
  MODULE_DELETED:     'Module Deleted',
  MODULE_REORDERED:   'Module Reordered',
  USER_CREATED:       'User Created',
  USER_DELETED:       'User Deleted',
  USER_ROLES_UPDATED: 'User Roles Updated',
  ROLE_CREATED:       'Role Created',
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function MetadataPreview({ metadata }: { metadata: any }) {
  const [expanded, setExpanded] = useState(false)
  if (!metadata || Object.keys(metadata).length === 0) return null

  const preview = Object.entries(metadata)
    .slice(0, 2)
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
    .join(' · ')

  return (
    <div className="mt-1">
      {expanded ? (
        <div>
          <pre className="text-xs bg-gray-50 rounded p-2 text-gray-600 overflow-auto max-h-32">
            {JSON.stringify(metadata, null, 2)}
          </pre>
          <button
            onClick={() => setExpanded(false)}
            className="text-xs text-gray-400 hover:text-gray-600 mt-1"
          >
            collapse
          </button>
        </div>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="text-xs text-gray-400 hover:text-gray-600 truncate max-w-xs text-left"
        >
          {preview} {Object.keys(metadata).length > 2 ? '...' : ''}
        </button>
      )}
    </div>
  )
}

export function AuditLogTable({ entries, users }: AuditLogTableProps) {
  const [filterAction, setFilterAction] = useState('')
  const [filterUser, setFilterUser] = useState('')
  const [filterEntity, setFilterEntity] = useState('')

  const allActions = useMemo(() =>
    [...new Set(entries.map(e => e.action))].sort(),
    [entries]
  )

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (filterAction && e.action !== filterAction) return false
      if (filterUser && e.user.id !== filterUser) return false
      if (filterEntity && e.entityType !== filterEntity) return false
      return true
    })
  }, [entries, filterAction, filterUser, filterEntity])

  return (
    <div className="space-y-4">

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 flex flex-wrap gap-3">
        <select
          value={filterAction}
          onChange={e => setFilterAction(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white text-black"
        >
          <option value="">All Actions</option>
          {allActions.map(a => (
            <option key={a} value={a}>{ACTION_LABELS[a] || a}</option>
          ))}
        </select>

        <select
          value={filterUser}
          onChange={e => setFilterUser(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white text-black"
        >
          <option value="">All Users</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>

        <select
          value={filterEntity}
          onChange={e => setFilterEntity(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white text-black"
        >
          <option value="">All Entity Types</option>
          <option value="page">Pages</option>
          <option value="module">Modules</option>
          <option value="user">Users</option>
          <option value="role">Roles</option>
        </select>

        {(filterAction || filterUser || filterEntity) && (
          <button
            onClick={() => {
              setFilterAction('')
              setFilterUser('')
              setFilterEntity('')
            }}
            className="text-sm text-gray-400 hover:text-gray-600 px-2"
          >
            Clear filters
          </button>
        )}

        <span className="ml-auto text-sm text-gray-400 self-center">
          {filtered.length} of {entries.length} entries
        </span>
      </div>

      {/* Log entries */}
      <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
        {filtered.length === 0 && (
          <div className="p-8 text-center text-gray-400 text-sm">
            No entries match the current filters.
          </div>
        )}
        {filtered.map(entry => (
          <div key={entry.id} className="px-6 py-4 flex items-start gap-4">
            {/* Timestamp */}
            <div className="text-xs text-gray-400 w-36 shrink-0 pt-0.5">
              {formatDate(entry.createdAt)}
            </div>

            {/* Actor */}
            <div className="w-32 shrink-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {entry.user.name}
              </p>
              <p className="text-xs text-gray-400 truncate">{entry.user.email}</p>
            </div>

            {/* Action badge */}
            <div className="shrink-0">
              <span className={`text-xs px-2 py-1 rounded font-medium ${
                ACTION_COLORS[entry.action] || 'bg-gray-100 text-gray-700'
              }`}>
                {ACTION_LABELS[entry.action] || entry.action}
              </span>
            </div>

            {/* Entity + metadata */}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 font-mono">
                {entry.entityType} · {entry.entityId.slice(0, 12)}...
              </p>
              <MetadataPreview metadata={entry.metadata} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}