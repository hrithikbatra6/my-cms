/* eslint-disable @typescript-eslint/no-empty-object-type */
import Link from 'next/link'
import { BreadcrumbItem } from '@cms/shared-types'

interface BreadcrumbConfig {
  // No config needed — breadcrumbs are auto-derived from the page hierarchy
}

interface BreadcrumbModuleProps {
  config: BreadcrumbConfig
  breadcrumbs?: BreadcrumbItem[]
  className?: string
}

export function BreadcrumbModule({ breadcrumbs = [], className = "" }: BreadcrumbModuleProps) {
  if (breadcrumbs.length === 0) return null

  return (
    <nav className={`${className ? className : 'flex items-center gap-1 text-sm text-gray-500 px-6 py-3 bg-white border-b'}`}>
      {breadcrumbs.map((crumb, index) => {
        const isLast = index === breadcrumbs.length - 1
        return (
          <span key={crumb.slug} className="flex items-center gap-1">
            {isLast ? (
              <span className="text-gray-800 font-medium">{crumb.title}</span>
            ) : (
              <>
                <Link
                  href={`/p/${crumb.slug}`}
                  className="hover:text-blue-600 transition-colors"
                >
                  {crumb.title}
                </Link>
                <span className="text-gray-300">/</span>
              </>
            )}
          </span>
        )
      })}
    </nav>
  )
}