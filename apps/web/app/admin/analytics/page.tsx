import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AnalyticsDashboard } from '@/app/components/admin/AnalyticsDashboard'

async function fetchAll(accessToken: string) {
  const base = 'http://localhost:3001/api/analytics'
  const headers = { Authorization: `Bearer ${accessToken}` }

  const [summary, topPages, viewsOverTime, activeUsers, contentGrowth] =
    await Promise.all([
      fetch(`${base}/summary`,       { headers, cache: 'no-store' }).then(r => r.json()),
      fetch(`${base}/top-pages`,     { headers, cache: 'no-store' }).then(r => r.json()),
      fetch(`${base}/views-over-time`, { headers, cache: 'no-store' }).then(r => r.json()),
      fetch(`${base}/active-users`,  { headers, cache: 'no-store' }).then(r => r.json()),
      fetch(`${base}/content-growth`, { headers, cache: 'no-store' }).then(r => r.json()),
    ])

  return { summary, topPages, viewsOverTime, activeUsers, contentGrowth }
}

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions)
  const data = await fetchAll(session!.user.accessToken)

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Last 30 days</p>
      </div>
      <AnalyticsDashboard {...data} />
    </div>
  )
}