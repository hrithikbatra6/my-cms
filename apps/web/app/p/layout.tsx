import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { SideNav } from "@/app/components/SideNav";
import { SignOutButton } from "@/app/components/SignOutButton";
import { CreatePageButton } from "@/app/components/admin/CreatePageButton";
import Link from "next/link";
import { SearchBar } from "../components/SearchBar";
import { NotificationBell } from "@/app/components/NotificationBell";
import { EditModeProvider } from "../context/EditModeContext";

async function getNavTree(accessToken: string) {
  const res = await fetch("http://localhost:3001/api/pages/tree", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

async function getAllPages(accessToken: string) {
  // Fetch flat tree for parent picker — admins need all pages
  const res = await fetch("http://localhost:3001/api/pages/tree", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const tree = await res.json();
  // Flatten the tree into a flat list for the parent picker
  return flattenTree(tree);
}

async function getUnreadCount(accessToken: string) {
  const res = await fetch(
    "http://localhost:3001/api/notifications/unread-count",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  );
  if (!res.ok) return 0;
  const data = await res.json();
  return data.count;
}

function flattenTree(nodes: any[]): any[] {
  return nodes.reduce((acc: any[], node: any) => {
    acc.push({ id: node.id, title: node.title, slug: node.slug });
    if (node.children?.length) {
      acc.push(...flattenTree(node.children));
    }
    return acc;
  }, []);
}

export default async function PagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.roles?.includes("admin") ?? false;

  const [tree, allPages, unreadCount] = await Promise.all([
    session ? getNavTree(session.user.accessToken) : Promise.resolve([]),
    isAdmin && session
      ? getAllPages(session.user.accessToken)
      : Promise.resolve([]),
    session ? getUnreadCount(session.user.accessToken) : Promise.resolve(0),
  ]);

  return (
    <EditModeProvider>
      <div className="flex min-h-screen">
        <aside className="w-64 bg-gray-900 text-white shrink-0 flex flex-col">
          <div className="p-4 border-b border-gray-700">
            <h1 className="text-lg font-bold">CMS Portal</h1>
            <p className="text-xs text-gray-400 mt-1">{session?.user?.name}</p>
          </div>
          {/* Search */}
          <div className="border-b border-gray-700">
            <SearchBar />
          </div>
          <div className="flex-1 overflow-y-auto">
          <SideNav tree={tree} isAdmin={isAdmin} />
          </div>
          <div className="p-4 border-t border-gray-700 space-y-2 overflow-visible relative">
            <div className="flex items-center justify-between overflow-visible">
              <div className="flex-1 space-y-2">
                {isAdmin && <CreatePageButton availableParents={allPages} />}
                {isAdmin && (
                  <Link
                    href="/admin/users"
                    className="w-full text-left text-sm text-gray-400 hover:text-white transition-colors py-1 block"
                  >
                    ⚙ Admin Panel
                  </Link>
                )}
                <SignOutButton />
              </div>
              <NotificationBell initialCount={unreadCount} isAdmin={isAdmin} />
            </div>
          </div>
        </aside>
        <main className="flex-1 bg-gray-50 overflow-auto">{children}</main>
      </div>
    </EditModeProvider>
  );
}
