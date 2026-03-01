import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { MediaLibrary } from '@/app/components/admin/MediaLibrary'

async function getMediaFiles(accessToken: string) {
  const res = await fetch('http://localhost:3001/api/media', {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export default async function MediaPage() {
  const session = await getServerSession(authOptions)
  const files = await getMediaFiles(session!.user.accessToken)

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
          <p className="text-gray-500 text-sm mt-1">
            {files.length} file{files.length !== 1 ? 's' : ''} uploaded
          </p>
        </div>
      </div>
      <MediaLibrary initialFiles={files} />
    </div>
  )
}