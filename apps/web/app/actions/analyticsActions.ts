'use server'

import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

async function getAdminSession() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Not authenticated')
  if (!session.user.roles.includes('admin')) throw new Error('Not authorized')
  return session
}

export async function fetchSummaryStats() {
  const session = await getAdminSession()
  const res = await fetch('http://localhost:3001/api/analytics/summary', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return null
  return res.json()
}

export async function fetchTopPages(days = 30) {
  const session = await getAdminSession()
  const res = await fetch(
    `http://localhost:3001/api/analytics/top-pages?days=${days}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )
  if (!res.ok) return []
  return res.json()
}

export async function fetchViewsOverTime(days = 30) {
  const session = await getAdminSession()
  const res = await fetch(
    `http://localhost:3001/api/analytics/views-over-time?days=${days}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )
  if (!res.ok) return []
  return res.json()
}

export async function fetchActiveUsers(days = 30) {
  const session = await getAdminSession()
  const res = await fetch(
    `http://localhost:3001/api/analytics/active-users?days=${days}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )
  if (!res.ok) return []
  return res.json()
}

export async function fetchContentGrowth(days = 30) {
  const session = await getAdminSession()
  const res = await fetch(
    `http://localhost:3001/api/analytics/content-growth?days=${days}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )
  if (!res.ok) return []
  return res.json()
}