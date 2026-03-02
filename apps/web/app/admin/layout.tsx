import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SignOutButton } from "@/app/components/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");
  if (!session.user.roles.includes("admin")) redirect("/p/home");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-900 text-white shrink-0 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-lg font-bold">CMS Admin</h1>
          <p className="text-xs text-gray-400 mt-1">{session.user.name}</p>
        </div>
        <nav className="flex-1 py-4">
          <Link
            href="/p/home"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
          >
            ← Back to Site
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Users & Roles
          </Link>
          {/* <Link
            href="/admin/users"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Users & Roles
          </Link> */}
          <Link
            href="/admin/audit"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Audit Log
          </Link>
          <Link
            href="/admin/media"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Media Library
          </Link>
          <Link
            href="/admin/analytics"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Analytics
          </Link>
          <Link
            href="/admin/helpdesk"
            className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors mt-1"
          >
            Helpdesk
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-700">
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 bg-gray-50 overflow-auto">{children}</main>
    </div>
  );
}
