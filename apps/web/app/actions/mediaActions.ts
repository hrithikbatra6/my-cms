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

export async function fetchMediaFiles() {
  const session = await getAdminSession()

  const res = await fetch('http://localhost:3001/api/media', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })

  if (!res.ok) return []
  return res.json()
}

export async function uploadMediaFile(formData: FormData) {
  const session = await getAdminSession()

  const res = await fetch('http://localhost:3001/api/media/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    body: formData,
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Upload failed')
  }

  revalidatePath('/admin/media')
  return res.json()
}

export async function deleteMediaFile(fileId: string) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/media/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
  })

  if (!res.ok) throw new Error('Failed to delete file')

  revalidatePath('/admin/media')
}