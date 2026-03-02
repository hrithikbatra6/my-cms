import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AdminHelpdeskQueue } from '@/app/components/admin/helpdesk/AdminHelpdeskQueue'

async function fetchAll(accessToken: string) {
  const base = 'http://localhost:3001/api/helpdesk'
  const h = { Authorization: `Bearer ${accessToken}` }
  const [ticketData, types, departments, itStaff] = await Promise.all([
    fetch(base,                  { headers: h, cache: 'no-store' }).then(r => r.json()),
    fetch(`${base}/types`,       { headers: h, cache: 'no-store' }).then(r => r.json()),
    fetch(`${base}/departments`, { headers: h, cache: 'no-store' }).then(r => r.json()),
    fetch(`${base}/it-staff`,    { headers: h, cache: 'no-store' }).then(r => r.json()),
  ])

  const tickets = Array.isArray(ticketData) ? ticketData : (ticketData.tickets ?? [])
  return { tickets, types, departments, itStaff }
}

export default async function AdminHelpdeskPage() {
  const session = await getServerSession(authOptions)
  const { tickets, types, departments, itStaff } = await fetchAll(
    session!.user.accessToken,
  )

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Helpdesk</h1>
        <p className="text-gray-500 text-sm mt-1">
          {tickets.length} ticket{tickets.length !== 1 ? 's' : ''} total
        </p>
      </div>
      <AdminHelpdeskQueue
        initialTickets={tickets}
        types={types}
        departments={departments}
        itStaff={itStaff}
      />
    </div>
  )
}