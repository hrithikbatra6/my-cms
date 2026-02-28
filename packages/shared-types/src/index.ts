// This is where all shared TypeScript interfaces will live.
// Both the API and the web app will import from here.

export interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  parentId: string | null;
  status: 'DRAFT' | 'PUBLISHED';
}

export interface NavNode {
  id: string
  title: string
  slug: string
  position: number
  status: string
  isActive: boolean
  isAncestor: boolean
  children: NavNode[]
}

export interface BreadcrumbItem {
  title: string
  slug: string
}