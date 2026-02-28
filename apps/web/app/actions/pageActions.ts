'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { redirect } from 'next/navigation'

async function getAdminSession() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Not authenticated')
  if (!session.user.roles.includes('admin')) throw new Error('Not authorized')
  return session
}

export async function createPage(data: {
  title: string
  slug: string
  parentId: string | null
  parentSlug: string | null
  status: 'DRAFT' | 'PUBLISHED'
}) {
  const session = await getAdminSession()

  const res = await fetch('http://localhost:3001/api/pages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to create page')
  }

  const page = await res.json()
  revalidatePath('/p', 'layout')

  // Return slug instead of redirecting — let client handle navigation
  return { slug: page.slug }
}

export async function updatePage(
  pageId: string,
  currentSlug: string,
  data: {
    title?: string
    slug?: string
    parentId?: string | null
    status?: 'DRAFT' | 'PUBLISHED'
  }
) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/pages/${pageId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to update page')
  }

  const page = await res.json()
  revalidatePath('/p', 'layout')
  revalidatePath(`/p/${page.slug}`)

  return { slug: page.slug }
}

export async function deletePage(pageId: string, currentSlug: string) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/pages/${pageId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${session.user.accessToken}`,
    },
  })

  if (!res.ok) throw new Error('Failed to delete page')

  revalidatePath('/p', 'layout')
  return { redirectTo: '/p/home' }
}

export async function setPageRoles(pageId: string, pageSlug: string, roleIds: string[]) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/pages/${pageId}/roles`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ roleIds }),
  })

  if (!res.ok) throw new Error('Failed to update page roles')

  revalidatePath('/p', 'layout')
  revalidatePath(`/p/${pageSlug}`)
}