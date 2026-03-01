'use server'

import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function searchPages(query: string) {
  const session = await getServerSession(authOptions)
  if (!session) return []
  if (query.trim().length < 2) return []

  const res = await fetch(
    `http://localhost:3001/api/search?q=${encodeURIComponent(query)}`,
    {
      headers: { Authorization: `Bearer ${session.user.accessToken}` },
      cache: 'no-store',
    }
  )

  if (!res.ok) return []
  return res.json()
}