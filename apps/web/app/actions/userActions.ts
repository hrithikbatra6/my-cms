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

export async function createUser(data: {
  email: string
  name: string
  password: string
  roleIds: string[]
}) {
  const session = await getAdminSession()

  const res = await fetch('http://localhost:3001/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to create user')
  }

  revalidatePath('/admin/users')
  return res.json()
}

export async function updateUserRoles(userId: string, roleIds: string[]) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/users/${userId}/roles`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ roleIds }),
  })

  if (!res.ok) throw new Error('Failed to update roles')

  revalidatePath('/admin/users')
  return res.json()
}

export async function deleteUser(userId: string) {
  const session = await getAdminSession()

  const res = await fetch(`http://localhost:3001/api/users/${userId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${session.user.accessToken}`,
    },
  })

  if (!res.ok) throw new Error('Failed to delete user')

  revalidatePath('/admin/users')
}

export async function createRole(name: string) {
  const session = await getAdminSession()

  const res = await fetch('http://localhost:3001/api/roles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    body: JSON.stringify({ name }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || 'Failed to create role')
  }

  revalidatePath('/admin/users')
  return res.json()
}

export async function fetchAllUsersForHelpdesk() {
  const session = await getSession() // now resolves correctly
  const res = await fetch('http://localhost:3001/api/users/directory', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function fetchUsers() {
  const session = await getAdminSession()
  const res = await fetch('http://localhost:3001/api/users', {
    headers: { Authorization: `Bearer ${session.user.accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}