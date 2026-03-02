'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

async function getSession() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Not authenticated')
  return session
}

async function getAdminSession() {
  const session = await getSession()
  if (!session.user.roles.includes('admin')) throw new Error('Not authorized')
  return session
}

function isITStaff(roles: string[]) {
  return roles.some(r => ['admin', 'it-staff', 'it-manager'].includes(r))
}

const API = 'http://localhost:3001/api/helpdesk'

// ── Config ───────────────────────────────────────────────

export async function fetchTicket(id: string) {
  const session = await getSession()
  const res = await fetch(`${API}/${id}`, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return null
  return res.json()  // ← is this line present?
}

export async function fetchTicketTypes() {
  const session = await getSession()
  const res = await fetch(`${API}/types`, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function createTicketType(name: string) {
  const session = await getAdminSession()
  const res = await fetch(`${API}/types`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error('Failed to create ticket type')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function deleteTicketType(id: string) {
  const session = await getAdminSession()
  await fetch(`${API}/types/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
  revalidatePath('/admin/helpdesk')
}

export async function fetchTicketDepartments() {
  const session = await getSession()
  const res = await fetch(`${API}/departments`, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function createTicketDepartment(name: string) {
  const session = await getAdminSession()
  const res = await fetch(`${API}/departments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error('Failed to create department')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function deleteTicketDepartment(id: string) {
  const session = await getAdminSession()
  await fetch(`${API}/departments/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
  revalidatePath('/admin/helpdesk')
}

// ── Tickets ───────────────────────────────────────────────

export async function fetchAllTickets(filters: {
  status?: string
  typeId?: string
  departmentId?: string
  assignedToId?: string
  priority?: string
  page?: number
} = {}) {
  const session = await getSession()
  const params = new URLSearchParams()
  if (filters.status)       params.set('status', filters.status)
  if (filters.typeId)       params.set('typeId', filters.typeId)
  if (filters.departmentId) params.set('departmentId', filters.departmentId)
  if (filters.assignedToId) params.set('assignedToId', filters.assignedToId)
  if (filters.priority)     params.set('priority', filters.priority)
  if (filters.page)         params.set('page', String(filters.page))

  const url = params.toString() ? `${API}?${params}` : API
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return { tickets: [], total: 0, page: 1, pageSize: 25, totalPages: 0 }
  
  const data = await res.json()
  
  // Handle both array response and paginated object response
  if (Array.isArray(data)) {
    return {
      tickets: data,
      total: data.length,
      page: 1,
      pageSize: data.length,
      totalPages: 1,
    }
  }
  return data
}

export async function searchTickets(query: string, filters: {
  status?: string
  page?: number
} = {}) {
  const session = await getSession()
  const params = new URLSearchParams({ q: query })
  if (filters.status) params.set('status', filters.status)
  if (filters.page)   params.set('page', String(filters.page))

  const res = await fetch(`${API}/search?${params}`, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return { tickets: [], total: 0, page: 1, pageSize: 25, totalPages: 0 }
  return res.json()
}

export async function createTicket(data: any) {
  const session = await getSession()
  const res = await fetch(API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to create ticket')
  }
  revalidatePath('/p', 'layout')
  return res.json()
}

export async function updateTicket(id: string, data: any) {
  const session = await getSession()
  if (!isITStaff(session.user.roles)) throw new Error('Not authorized')
  const res = await fetch(`${API}/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update ticket')
  revalidatePath('/p', 'layout')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function assignTicket(ticketId: string, assignedToId: string) {
  const session = await getSession()
  const res = await fetch(`${API}/${ticketId}/assign`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ assignedToId }),
  })
  if (!res.ok) throw new Error('Failed to assign ticket')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function acceptTicketAs(
  ticketId: string,
  acceptType: 'User' | 'Infrastructure' | 'Project' | 'External',
) {
  const session = await getSession()
  const res = await fetch(`${API}/${ticketId}/accept`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ acceptType }),
  })
  if (!res.ok) throw new Error('Failed to accept ticket')
  revalidatePath('/p', 'layout')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function addTicketEvent(ticketId: string, data: any) {
  const session = await getSession()
  const res = await fetch(`${API}/${ticketId}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to add event')
  revalidatePath('/p', 'layout')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function updateTicketEvent(eventId: string, data: any) {
  const session = await getSession()
  const res = await fetch(`${API}/events/${eventId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update event')
  revalidatePath('/p', 'layout')
  revalidatePath('/admin/helpdesk')
  return res.json()
}

export async function deleteTicketEvent(eventId: string) {
  const session = await getAdminSession()
  await fetch(`${API}/events/${eventId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
  revalidatePath('/p', 'layout')
  revalidatePath('/admin/helpdesk')
}

export async function fetchITStaff() {
  const session = await getSession()
  const res = await fetch(`${API}/it-staff`, {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}