/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

async function getAdminSession() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Not authenticated')
  if (!session.user.roles.includes('admin')) throw new Error('Not authorized')
  return session
}

export async function addModule(
  pageId: string,
  pageSlug: string,
  moduleType: string,
  config: any,
  position: number
) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/pages/${pageId}/modules`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ moduleType, config, position }),
  })

  if (!res.ok) throw new Error('Failed to add module')

  revalidatePath(`/p/${pageSlug}`)
}

export async function updateModule(
  moduleId: string,
  pageSlug: string,
  config: any
) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/modules/${moduleId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ config }),
  })

  if (!res.ok) throw new Error('Failed to update module')

  revalidatePath(`/p/${pageSlug}`)
}
export async function deleteModule(moduleId: string, pageSlug: string) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/modules/${moduleId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${session.user.accessToken}`,
    },
  })

  if (!res.ok) throw new Error('Failed to delete module')

  revalidatePath(`/p/${pageSlug}`)
}

export async function reorderModules(
  pageId: string,
  pageSlug: string,
  moduleId: string,
  direction: 'up' | 'down'
) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/pages/${pageId}/modules/reorder`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ moduleId, direction }),
  })

  if (!res.ok) throw new Error('Failed to reorder modules')

  revalidatePath(`/p/${pageSlug}`)
}