import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { SideNav } from '@/app/components/SideNav'
import { SignOutButton } from '@/app/components/SignOutButton'

async function getNavTree(accessToken: string) {
  const res = await fetch(
    `http://localhost:3001/api/pages/tree`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    }
  )
  if (!res.ok) return []
  return res.json()
}

export default async function PagesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  const tree = session
    ? await getNavTree(session.user.accessToken)
    : []

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-900 text-white shrink-0 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-lg font-bold">CMS Portal</h1>
          <p className="text-xs text-gray-400 mt-1">{session?.user?.name}</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SideNav tree={tree} />
        </div>
        <div className="p-4 border-t border-gray-700">
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 bg-gray-50 overflow-auto">
        {children}
      </main>
    </div>
  )
}