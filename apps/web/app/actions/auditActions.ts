'use server'

import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

async function getAdminSession() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Not authenticated')
  if (!session.user.roles.includes('admin')) throw new Error('Not authorized')
  return session
}

export async function fetchAuditLog(filters?: {
  action?: string
  userId?: string
  entityType?: string
  limit?: number
}) {
  const session = await getAdminSession()

  const params = new URLSearchParams()
  if (filters?.action) params.set('action', filters.action)
  if (filters?.userId) params.set('userId', filters.userId)
  if (filters?.entityType) params.set('entityType', filters.entityType)
  if (filters?.limit) params.set('limit', String(filters.limit))

  const res = await fetch(
    `http://localhost:3001/api/audit?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )

  if (!res.ok) return []
  return res.json()
}

export async function fetchEntityAuditLog(entityType: string, entityId: string) {
  const session = await getAdminSession()

  const res = await fetch(
    `http://localhost:3001/api/audit/entity/${entityType}/${entityId}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )

  if (!res.ok) return []
  return res.json()
}