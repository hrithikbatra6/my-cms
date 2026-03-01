'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavNode } from '@cms/shared-types'
import { useState } from 'react'

function NavItem({ node, depth = 0 }: { node: NavNode; depth?: number }) {
  const pathname = usePathname()
  const currentSlug = pathname.replace('/p/', '')

  const isActive = node.slug === currentSlug
  const isAncestor = pathname.startsWith(`/p/${node.slug}/`) ||
                     currentSlug.startsWith(`${node.slug}/`)
  const hasChildren = node.children.length > 0
  const isDraft = node.status === 'DRAFT'

  const [isOpen, setIsOpen] = useState(isActive || isAncestor)

  const indent = depth * 12

  return (
    <div>
      <div
        className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer rounded mx-2 my-0.5 transition-colors ${
          isActive
            ? 'bg-blue-600 text-white'
            : isAncestor
            ? 'bg-gray-700 text-gray-100'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`}
        style={{ paddingLeft: `${16 + indent}px` }}
      >
        <Link href={`/p/${node.slug}`} className="flex-1 flex items-center gap-2">
          <span className={isDraft ? 'opacity-60 italic' : ''}>{node.title}</span>
          {isDraft && (
            <span className="text-xs bg-yellow-500 text-yellow-900 px-1 rounded font-mono opacity-80">
              draft
            </span>
          )}
        </Link>
        {hasChildren && (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="ml-2 p-1 rounded hover:bg-gray-600"
            aria-label={isOpen ? 'Collapse' : 'Expand'}
          >
            <span className="text-xs">{isOpen ? '▾' : '▸'}</span>
          </button>
        )}
      </div>

      {hasChildren && isOpen && (
        <div>
          {node.children.map(child => (
            <NavItem key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function SideNav({ tree }: { tree: NavNode[] }) {
  if (!tree.length) {
    return <p className="text-gray-500 text-sm p-4">No pages available.</p>
  }

  return (
    <nav className="py-4">
      {tree.map(node => (
        <NavItem key={node.id} node={node} depth={0} />
      ))}
    </nav>
  )
}