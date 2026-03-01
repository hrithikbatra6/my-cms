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

export async function fetchNotifications() {
  const session = await getSession()
  const res = await fetch('http://localhost:3001/api/notifications', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function fetchUnreadCount() {
  const session = await getSession()
  const res = await fetch('http://localhost:3001/api/notifications/unread-count', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return { count: 0 }
  return res.json()
}

export async function markNotificationRead(notificationId: string) {
  const session = await getSession()
  await fetch(`http://localhost:3001/api/notifications/${notificationId}/read`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
}

export async function markAllNotificationsRead() {
  const session = await getSession()
  await fetch('http://localhost:3001/api/notifications/mark-all-read', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
}

export async function createNotification(data: {
  title: string
  message: string
  type: string
  link?: string
  roleIds: string[]
}) {
  const session = await getAdminSession()
  const res = await fetch('http://localhost:3001/api/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to create notification')
  }
  revalidatePath('/p', 'layout')
  return res.json()
}

export async function deleteNotification(notificationId: string) {
  const session = await getAdminSession()
  await fetch(`http://localhost:3001/api/notifications/${notificationId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })
  revalidatePath('/p', 'layout')
}

export async function fetchAllNotifications() {
  const session = await getAdminSession()
  const res = await fetch('http://localhost:3001/api/notifications/all', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}