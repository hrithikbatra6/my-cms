'use client'

import { useRouter } from 'next/navigation'

interface SummaryStats {
  totalPages: number
  publishedPages: number
  draftPages: number
  totalModules: number
  totalUsers: number
  totalViewsAllTime: number
  viewsLast30Days: number
  viewsLast7Days: number
  pagesCreatedLast30Days: number
}

interface TopPage {
  pageId: string
  views: number
  page: { title: string; slug: string; status: string } | null
}

interface TimePoint {
  date: string
  count: number
}

interface GrowthPoint {
  date: string
  pages: number
  modules: number
}

interface ActiveUser {
  userId: string
  views: number
  user: {
    name: string
    email: string
    roles: { role: { name: string } }[]
  } | null
}

interface AnalyticsDashboardProps {
  summary: SummaryStats
  topPages: TopPage[]
  viewsOverTime: TimePoint[]
  activeUsers: ActiveUser[]
  contentGrowth: GrowthPoint[]
}

// ── Stat Card ─────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  color = 'blue',
}: {
  label: string
  value: number | string
  sub?: string
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'gray'
}) {
  const colors: Record<string, string> = {
    blue:   'bg-blue-50 border-blue-200 text-blue-700',
    green:  'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    gray:   'bg-gray-50 border-gray-200 text-gray-700',
  }

  return (
    <div className={`rounded-lg border p-5 ${colors[color]}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-3xl font-bold mt-1">{value.toLocaleString()}</p>
      {sub && <p className="text-xs mt-1 opacity-60">{sub}</p>}
    </div>
  )
}

// ── Inline Sparkline ──────────────────────────────────────

function Sparkline({ data, color = '#3b82f6' }: { data: number[]; color?: string }) {
  if (data.length < 2) return null

  const max = Math.max(...data, 1)
  const w = 120
  const h = 36
  const pad = 2

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2)
    const y = h - pad - (v / max) * (h - pad * 2)
    return `${x},${y}`
  })

  const pathD = `M ${points.join(' L ')}`

  // Fill path
  const fillD = `M ${pad},${h - pad} L ${points.join(' L ')} L ${w - pad},${h - pad} Z`

  return (
    <svg width={w} height={h} className="opacity-70">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill="url(#sg)" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

// ── Bar Chart ─────────────────────────────────────────────

function BarChart({
  data,
  valueKey,
  color = '#3b82f6',
  height = 120,
}: {
  data: { date: string; [key: string]: any }[]
  valueKey: string
  color?: string
  height?: number
}) {
  if (!data.length) return <p className="text-gray-400 text-sm py-4">No data yet.</p>

  const values = data.map(d => d[valueKey] as number)
  const max = Math.max(...values, 1)

  // Show every Nth label to avoid crowding
  const labelInterval = Math.ceil(data.length / 7)

  return (
    <div className="w-full overflow-hidden">
      <div className="flex items-end gap-0.5" style={{ height }}>
        {data.map((d, i) => {
          const pct = (d[valueKey] / max) * 100
          return (
            <div
              key={d.date}
              className="flex-1 flex flex-col items-center justify-end group relative"
              style={{ height: '100%' }}
            >
              {/* Tooltip */}
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                {d.date.slice(5)}: {d[valueKey]}
              </div>
              <div
                style={{
                  height: `${Math.max(pct, d[valueKey] > 0 ? 2 : 0)}%`,
                  backgroundColor: color,
                  width: '100%',
                  borderRadius: '2px 2px 0 0',
                  opacity: 0.8,
                  transition: 'opacity 0.15s',
                }}
                className="hover:opacity-100"
              />
            </div>
          )
        })}
      </div>
      {/* X-axis labels */}
      <div className="flex gap-0.5 mt-1">
        {data.map((d, i) => (
          <div key={d.date} className="flex-1 text-center">
            {i % labelInterval === 0 && (
              <span className="text-xs text-gray-400">{d.date.slice(5)}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Dual Bar Chart ────────────────────────────────────────

function DualBarChart({
  data,
  keyA,
  keyB,
  colorA = '#3b82f6',
  colorB = '#10b981',
  labelA,
  labelB,
  height = 120,
}: {
  data: { date: string; [key: string]: any }[]
  keyA: string
  keyB: string
  colorA?: string
  colorB?: string
  labelA: string
  labelB: string
  height?: number
}) {
  if (!data.length) return <p className="text-gray-400 text-sm py-4">No data yet.</p>

  const allValues = data.flatMap(d => [d[keyA], d[keyB]] as number[])
  const max = Math.max(...allValues, 1)
  const labelInterval = Math.ceil(data.length / 7)

  return (
    <div>
      <div className="flex gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorA }} />
          <span className="text-xs text-gray-500">{labelA}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorB }} />
          <span className="text-xs text-gray-500">{labelB}</span>
        </div>
      </div>
      <div className="w-full overflow-hidden">
        <div className="flex items-end gap-0.5" style={{ height }}>
          {data.map((d, i) => {
            const pctA = (d[keyA] / max) * 100
            const pctB = (d[keyB] / max) * 100
            return (
              <div
                key={d.date}
                className="flex-1 flex items-end gap-px group relative"
                style={{ height: '100%' }}
              >
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                  {d.date.slice(5)}: {labelA} {d[keyA]}, {labelB} {d[keyB]}
                </div>
                <div style={{ height: `${Math.max(pctA, d[keyA] > 0 ? 2 : 0)}%`, backgroundColor: colorA, flex: 1, borderRadius: '2px 2px 0 0', opacity: 0.8 }} />
                <div style={{ height: `${Math.max(pctB, d[keyB] > 0 ? 2 : 0)}%`, backgroundColor: colorB, flex: 1, borderRadius: '2px 2px 0 0', opacity: 0.8 }} />
              </div>
            )
          })}
        </div>
        <div className="flex gap-0.5 mt-1">
          {data.map((d, i) => (
            <div key={d.date} className="flex-1 text-center">
              {i % labelInterval === 0 && (
                <span className="text-xs text-gray-400">{d.date.slice(5)}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────

export function AnalyticsDashboard({
  summary,
  topPages,
  viewsOverTime,
  activeUsers,
  contentGrowth,
}: AnalyticsDashboardProps) {
  const router = useRouter()
  const viewCounts = viewsOverTime.map(d => d.count)

  return (
    <div className="space-y-8">

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Views (7 days)"
          value={summary.viewsLast7Days}
          sub={`${summary.viewsLast30Days.toLocaleString()} last 30 days`}
          color="blue"
        />
        <StatCard
          label="Published Pages"
          value={summary.publishedPages}
          sub={`${summary.draftPages} draft`}
          color="green"
        />
        <StatCard
          label="Total Modules"
          value={summary.totalModules}
          color="purple"
        />
        <StatCard
          label="Total Users"
          value={summary.totalUsers}
          sub={`${summary.totalViewsAllTime.toLocaleString()} views all time`}
          color="gray"
        />
      </div>

      {/* Views over time */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-gray-900">Page Views</h2>
            <p className="text-xs text-gray-400 mt-0.5">Daily views over last 30 days</p>
          </div>
          <Sparkline data={viewCounts} color="#3b82f6" />
        </div>
        <BarChart data={viewsOverTime} valueKey="count" color="#3b82f6" height={140} />
      </div>

      {/* Top pages + Active users side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top pages */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Pages</h2>
          {topPages.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">No page views recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {topPages.map((item, index) => {
                const maxViews = topPages[0].views
                const pct = (item.views / maxViews) * 100
                return (
                  <div key={item.pageId}>
                    <div className="flex items-center justify-between mb-1">
                      <button
                        onClick={() => router.push(`/p/${item.page?.slug}`)}
                        className="text-sm text-blue-600 hover:text-blue-800 text-left truncate max-w-xs"
                      >
                        {index + 1}. {item.page?.title}
                      </button>
                      <span className="text-sm font-medium text-gray-700 ml-2 flex-shrink-0">
                        {item.views.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-400 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">/p/{item.page?.slug}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Active users */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Most Active Users</h2>
          {activeUsers.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">No activity recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {activeUsers.map((item, index) => (
                <div key={item.userId} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.user?.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-400 truncate">{item.user?.email}</p>
                      {item.user?.roles.map(ur => (
                        <span key={ur.role.name} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-mono">
                          {ur.role.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {item.views.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">views</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content growth */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-900">Content Growth</h2>
          <p className="text-xs text-gray-400 mt-0.5">Pages and modules created per day</p>
        </div>
        <DualBarChart
          data={contentGrowth}
          keyA="pages"
          keyB="modules"
          colorA="#6366f1"
          colorB="#10b981"
          labelA="Pages"
          labelB="Modules"
          height={120}
        />
      </div>

    </div>
  )
}