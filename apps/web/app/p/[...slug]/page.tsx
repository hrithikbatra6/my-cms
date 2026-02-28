import { getServerSession } from 'next-auth/next'
import { notFound, redirect } from 'next/navigation'
import { PageRenderer } from '@/app/components/PageRenderer'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

interface PageProps {
  params: Promise<{ slug: string[] }>
}

async function getPage(slug: string, accessToken: string) {
  const res = await fetch(
    `http://localhost:3001/api/pages/${slug}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    }
  )
  if (res.status === 404) return null
  if (res.status === 403) return 'forbidden'
  if (!res.ok) return null
  return res.json()
}

export default async function PageRoute({ params }: PageProps) {
  const { slug } = await params
  const fullSlug = slug.join('/')

  const session = await getServerSession(authOptions)

  if (!session) redirect('/login')

  // Derive isAdmin server-side — never trust the client for this
  const isAdmin = session.user.roles.includes('admin')

  const page = await getPage(fullSlug, session!.user.accessToken)

  if (!page) notFound()

  if (page === 'forbidden') {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-gray-600 mt-2">You do not have permission to view this page.</p>
      </div>
    )
  }

  return <PageRenderer page={page} isAdmin={isAdmin} />
}