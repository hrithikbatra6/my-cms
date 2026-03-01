import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { UserTable } from '@/app/components/admin/UserTable'
// import { BreadcrumbModule } from '@/app/components/BreadcrumbModule'

async function getUsers(accessToken: string) {
  const res = await fetch('http://localhost:3001/api/users', {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

async function getRoles(accessToken: string) {
  const res = await fetch('http://localhost:3001/api/roles', {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export default async function UsersPage() {
  const session = await getServerSession(authOptions)

  const [users, roles] = await Promise.all([
    getUsers(session!.user.accessToken),
    getRoles(session!.user.accessToken),
  ])

  return (
    <div className="p-8">
      <div className="mb-5 flex items-center justify-between ">
        <div>
          <h1 className="text-2xl font-bold text-black">Users & Roles</h1>
          <p className="text-gray-500 text-sm mt-1 mb-1">
            {users.length} users · {roles.length} roles
          </p>
          {/* <BreadcrumbModule className="bg-transparent border-none flex items-center gap-1 text-sm text-gray-600 px-1 py-3"
            config={{}} 
            breadcrumbs={[
              { title: 'Home', slug: 'home' },
              { title: 'Admin', slug: 'Admin' }
            ]}
          /> */}
        </div>
      </div>
      <UserTable users={users} roles={roles} />
    </div>
  )
}