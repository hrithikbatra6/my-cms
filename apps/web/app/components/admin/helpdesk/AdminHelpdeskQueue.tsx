'use client'

import { useState, useTransition } from 'react'
import {
  createTicketType,
  deleteTicketType,
  createTicketDepartment,
  deleteTicketDepartment,
} from '@/app/actions/helpdeskActions'

interface Ticket {
  id: string
  ticketNumber: number
  status: string
  priority: number
  message: string
  serviceLocation: string
  computerName?: string
  createdAt: string
  type: { id: string; name: string }
  department: { id: string; name: string }
  submittedBy: { id: string; name: string; email: string }
  assignedTo: { id: string; name: string; email: string } | null
  events: any[]
}

const STATUS_COLORS: Record<string, string> = {
  New:      'bg-blue-100 text-blue-700',
  Accepted: 'bg-purple-100 text-purple-700',
  Pending:  'bg-yellow-100 text-yellow-700',
  Rejected: 'bg-red-100 text-red-700',
  Complete: 'bg-green-100 text-green-700',
}

function priorityColor(p: number) {
  if (p >= 8) return 'bg-red-500'
  if (p >= 5) return 'bg-orange-400'
  if (p >= 3) return 'bg-yellow-400'
  return 'bg-green-400'
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

interface AdminHelpdeskQueueProps {
  initialTickets: Ticket[]
  types: { id: string; name: string }[]
  departments: { id: string; name: string }[]
  itStaff: { id: string; name: string; email: string }[]
}

export function AdminHelpdeskQueue({
  initialTickets,
  types: initialTypes,
  departments: initialDepartments,
  itStaff,
}: AdminHelpdeskQueueProps) {
  const [activeTab, setActiveTab] = useState<'queue' | 'config'>('queue')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterAssignee, setFilterAssignee] = useState('')
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [types, setTypes] = useState(initialTypes)
  const [departments, setDepartments] = useState(initialDepartments)
  const [isPending, startTransition] = useTransition()

  // Filter tickets
  const filtered = initialTickets.filter(t => {
    if (filterStatus && t.status !== filterStatus) return false
    if (filterType && t.type.id !== filterType) return false
    if (filterAssignee === 'unassigned' && t.assignedTo) return false
    if (filterAssignee && filterAssignee !== 'unassigned' && t.assignedTo?.id !== filterAssignee) return false
    if (filterPriority === 'high' && t.priority < 7) return false
    if (filterPriority === 'medium' && (t.priority < 4 || t.priority > 6)) return false
    if (filterPriority === 'low' && t.priority > 3) return false
    return true
  })

  // Stats
  const stats = {
    total:    initialTickets.length,
    open:     initialTickets.filter(t => !['Complete', 'Rejected'].includes(t.status)).length,
    high:     initialTickets.filter(t => t.priority >= 7).length,
    unassigned: initialTickets.filter(t => !t.assignedTo).length,
  }

  return (
    <div className="space-y-6">

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {(['queue', 'config'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium capitalize border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'queue' ? 'Ticket Queue' : 'Configuration'}
          </button>
        ))}
      </div>

      {activeTab === 'queue' && (
        <div className="space-y-6">

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total', value: stats.total, color: 'text-gray-900' },
              { label: 'Open', value: stats.open, color: 'text-blue-600' },
              { label: 'High Priority', value: stats.high, color: 'text-red-600' },
              { label: 'Unassigned', value: stats.unassigned, color: 'text-orange-600' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 flex flex-wrap gap-3">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white"
            >
              <option value="">All Statuses</option>
              {['New', 'Accepted', 'Pending', 'Rejected', 'Complete'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white"
            >
              <option value="">All Types</option>
              {types.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white"
            >
              <option value="">All Priorities</option>
              <option value="high">High (7–10)</option>
              <option value="medium">Medium (4–6)</option>
              <option value="low">Low (1–3)</option>
            </select>

            <select
              value={filterAssignee}
              onChange={e => setFilterAssignee(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white"
            >
              <option value="">All Assignees</option>
              <option value="unassigned">Unassigned</option>
              {itStaff.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>

            {(filterStatus || filterType || filterPriority || filterAssignee) && (
              <button
                onClick={() => {
                  setFilterStatus('')
                  setFilterType('')
                  setFilterPriority('')
                  setFilterAssignee('')
                }}
                className="text-sm text-gray-400 hover:text-gray-600 px-2"
              >
                Clear
              </button>
            )}

            <span className="ml-auto text-sm text-gray-400 self-center">
              {filtered.length} of {initialTickets.length}
            </span>
          </div>

          {/* Ticket table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Ticket
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Type / Dept
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Priority
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Submitted By
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Assigned To
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">
                      No tickets match the current filters.
                    </td>
                  </tr>
                )}
                {filtered.map(ticket => (
                  <tr
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="font-mono font-medium text-gray-900">
                        HD-{String(ticket.ticketNumber).padStart(4, '0')}
                      </p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {ticket.message.slice(0, 60)}
                        {ticket.message.length > 60 ? '...' : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{ticket.type.name}</p>
                      <p className="text-xs text-gray-500">{ticket.department.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${priorityColor(ticket.priority)}`} />
                        <span className="font-medium">{ticket.priority}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        STATUS_COLORS[ticket.status] || 'bg-gray-100 text-gray-600'
                      }`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{ticket.submittedBy.name}</p>
                      <p className="text-xs text-gray-500">{ticket.submittedBy.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {ticket.assignedTo ? (
                        <p className="text-gray-900">{ticket.assignedTo.name}</p>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {formatDate(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <ConfigPanel
          types={types}
          departments={departments}
          onTypesChange={setTypes}
          onDepartmentsChange={setDepartments}
        />
      )}

      {/* Ticket detail modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setSelectedTicket(null)}
          />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto mx-4">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <p className="font-mono font-bold text-gray-900">
                  HD-{String(selectedTicket.ticketNumber).padStart(4, '0')}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {selectedTicket.type.name} · {selectedTicket.department.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Status</p>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium mt-1 inline-block ${
                    STATUS_COLORS[selectedTicket.status] || 'bg-gray-100 text-gray-600'
                  }`}>
                    {selectedTicket.status}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Priority</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${priorityColor(selectedTicket.priority)}`} />
                    <span className="font-bold text-sm">{selectedTicket.priority} / 10</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Assigned To</p>
                  <p className="text-sm font-medium mt-1">
                    {selectedTicket.assignedTo?.name || (
                      <span className="text-gray-400 italic font-normal">Unassigned</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Message */}
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                  Message
                </p>
                <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3">
                  {selectedTicket.message}
                </p>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Submitted By</p>
                  <p className="font-medium">{selectedTicket.submittedBy.name}</p>
                  <p className="text-xs text-gray-400">{selectedTicket.submittedBy.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Service Location</p>
                  <p className="font-medium">{selectedTicket.serviceLocation}</p>
                </div>
                {selectedTicket.computerName && (
                  <div>
                    <p className="text-xs text-gray-500">Computer Name</p>
                    <p className="font-medium font-mono">{selectedTicket.computerName}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-500">Submitted</p>
                  <p className="font-medium">{formatDate(selectedTicket.createdAt)}</p>
                </div>
              </div>

              {/* Events */}
              {(selectedTicket.events?.length ?? 0) > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                    Events ({selectedTicket.events?.length ?? 0})
                  </p>
                  <div className="space-y-2">
                    {(selectedTicket.events ?? []).map((event: any) => (
                      <div
                        key={event.id}
                        className={`rounded-lg p-3 text-sm ${
                          event.isSystemGenerated
                            ? 'bg-blue-50 border border-blue-100'
                            : 'bg-gray-50 border border-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            STATUS_COLORS[event.status] || 'bg-gray-100 text-gray-600'
                          }`}>
                            {event.status}
                          </span>
                          <span className="text-xs text-gray-400">
                            {event.minutes > 0 ? `${event.minutes} min` : ''}
                          </span>
                          <span className="text-xs text-gray-400 ml-auto">
                            {formatDate(event.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-gray-900">
                          {event.description}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {event.isSystemGenerated ? '🤖 System' : event.user.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-center text-xs text-gray-400 pt-2">
                Open the Helpdesk module on the IT page for full editing capabilities.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Config Panel ──────────────────────────────────────────

function ConfigPanel({
  types,
  departments,
  onTypesChange,
  onDepartmentsChange,
}: {
  types: { id: string; name: string }[]
  departments: { id: string; name: string }[]
  onTypesChange: (t: any[]) => void
  onDepartmentsChange: (d: any[]) => void
}) {
  const [newType, setNewType] = useState('')
  const [newDept, setNewDept] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleAddType() {
    if (!newType.trim()) return
    startTransition(async () => {
      const t = await createTicketType(newType.trim())
      onTypesChange(prev => [...prev, t])
      setNewType('')
    })
  }

  function handleDeleteType(id: string) {
    if (!confirm('Delete this ticket type?')) return
    startTransition(async () => {
      await deleteTicketType(id)
      onTypesChange(prev => prev.filter(t => t.id !== id))
    })
  }

  function handleAddDept() {
    if (!newDept.trim()) return
    startTransition(async () => {
      const d = await createTicketDepartment(newDept.trim())
      onDepartmentsChange(prev => [...prev, d])
      setNewDept('')
    })
  }

  function handleDeleteDept(id: string) {
    if (!confirm('Delete this department?')) return
    startTransition(async () => {
      await deleteTicketDepartment(id)
      onDepartmentsChange(prev => prev.filter(d => d.id !== id))
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Ticket Types */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Ticket Types</h2>
        <div className="space-y-2 mb-4">
          {types.map(type => (
            <div key={type.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-900">{type.name}</span>
              <button
                onClick={() => handleDeleteType(type.id)}
                disabled={isPending}
                className="text-red-400 hover:text-red-600 text-xs transition-colors"
              >
                Delete
              </button>
            </div>
          ))}
          {types.length === 0 && (
            <p className="text-sm text-gray-400 italic">No ticket types yet.</p>
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={newType}
            onChange={e => setNewType(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddType()}
            placeholder="New ticket type..."
            className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm"
          />
          <button
            onClick={handleAddType}
            disabled={isPending || !newType.trim()}
            className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Departments */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Departments</h2>
        <div className="space-y-2 mb-4">
          {departments.map(dept => (
            <div key={dept.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-900">{dept.name}</span>
              <button
                onClick={() => handleDeleteDept(dept.id)}
                disabled={isPending}
                className="text-red-400 hover:text-red-600 text-xs transition-colors"
              >
                Delete
              </button>
            </div>
          ))}
          {departments.length === 0 && (
            <p className="text-sm text-gray-400 italic">No departments yet.</p>
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={newDept}
            onChange={e => setNewDept(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddDept()}
            placeholder="New department..."
            className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm"
          />
          <button
            onClick={handleAddDept}
            disabled={isPending || !newDept.trim()}
            className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}