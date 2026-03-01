import { getServerSession } from "next-auth/next";
import { notFound, redirect } from "next/navigation";
import { PageRenderer } from "@/app/components/PageRenderer";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PageViewTracker } from "@/app/components/PageViewTracker";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

async function getPage(slug: string, accessToken: string) {
  const res = await fetch(`http://localhost:3001/api/pages/${slug}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (res.status === 403) return "forbidden";
  if (!res.ok) return null;
  return res.json();
}

async function getAllPages(accessToken: string) {
  const res = await fetch("http://localhost:3001/api/pages/tree", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return flattenTree(await res.json());
}

async function getAllRoles(accessToken: string) {
  const res = await fetch("http://localhost:3001/api/roles", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

async function getPageRoles(pageId: string, accessToken: string) {
  const res = await fetch(`http://localhost:3001/api/pages/${pageId}/roles`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

function flattenTree(nodes: any[]): any[] {
  return nodes.reduce((acc: any[], node: any) => {
    acc.push({ id: node.id, title: node.title, slug: node.slug });
    if (node.children?.length) acc.push(...flattenTree(node.children));
    return acc;
  }, []);
}

export default async function PageRoute({ params }: PageProps) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const isAdmin = session.user.roles.includes("admin");

  const page = await getPage(fullSlug, session!.user.accessToken);

  if (!page) notFound();
  if (page === "forbidden") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-gray-600 mt-2">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  // Fetch admin-only data in parallel
  const [allPages, allRoles, pageRoles] = await Promise.all([
    isAdmin ? getAllPages(session!.user.accessToken) : Promise.resolve([]),
    isAdmin ? getAllRoles(session!.user.accessToken) : Promise.resolve([]),
    isAdmin
      ? getPageRoles(page.id, session!.user.accessToken)
      : Promise.resolve([]),
  ]);

  return (
    <>
      <PageViewTracker
        pageId={page.id}
        accessToken={session!.user.accessToken}
      />
      <PageRenderer
        page={page}
        isAdmin={isAdmin}
        availableParents={allPages.filter((p: any) => p.id !== page.id)}
        allRoles={allRoles}
        currentPageRoles={pageRoles}
      />
    </>
  );
}
