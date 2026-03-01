import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AuditLogTable } from '@/app/components/admin/AuditLogTable'

async function getAuditLog(accessToken: string) {
  const res = await fetch('http://localhost:3001/api/audit?limit=200', {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

async function getUsers(accessToken: string) {
  const res = await fetch('http://localhost:3001/api/users', {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export default async function AuditPage() {
  const session = await getServerSession(authOptions)

  const [entries, users] = await Promise.all([
    getAuditLog(session!.user.accessToken),
    getUsers(session!.user.accessToken),
  ])

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-500 text-sm mt-1">
          {entries.length} entries — all CMS activity recorded here
        </p>
      </div>
      <AuditLogTable entries={entries} users={users} />
    </div>
  )
}