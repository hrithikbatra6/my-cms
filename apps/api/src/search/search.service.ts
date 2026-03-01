import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(query: string, userRoles: string[]) {
    if (!query || query.trim().length < 2) return []

    const isAdmin = userRoles.includes('admin')
    const term = query.trim().toLowerCase()

    // Fetch all published pages with their roles and modules
    const pages = await this.prisma.page.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        roles: { include: { role: true } },
        modules: {
          orderBy: { position: 'asc' },
          select: { id: true, moduleType: true, config: true }
        }
      }
    })

    const results: SearchResult[] = []

    for (const page of pages) {
      // RBAC check — same logic as getPageBySlug
      const pageRoleNames = page.roles.map(pr => pr.role.name)
      if (pageRoleNames.length > 0 && !isAdmin) {
        const hasAccess = pageRoleNames.some(r => userRoles.includes(r))
        if (!hasAccess) continue
      }

      // Score the page against the query
      const score = this.scoreMatch(page, term)
      if (score === 0) continue

      // Extract a text excerpt from the first matching module
      const excerpt = this.extractExcerpt(page.modules, term)

      results.push({
        pageId: page.id,
        title: page.title,
        slug: page.slug,
        excerpt,
        score,
      })
    }

    // Sort by score descending, return top 10
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
  }

  private scoreMatch(page: any, term: string): number {
    let score = 0

    // Title match — highest weight
    const title = page.title.toLowerCase()
    if (title === term) score += 100
    else if (title.startsWith(term)) score += 60
    else if (title.includes(term)) score += 30

    // Slug match — medium weight
    const slug = page.slug.toLowerCase()
    if (slug.includes(term)) score += 20

    // Module content match — lower weight
    for (const module of page.modules) {
      const content = this.extractModuleText(module)
      if (content.toLowerCase().includes(term)) {
        score += 10
        break // Only count content match once per page
      }
    }

    return score
  }

  private extractModuleText(module: any): string {
    if (!module.config) return ''
    // Handle RichText modules
    if (module.moduleType === 'RichText' && module.config.content) {
      return module.config.content
    }
    // Generic fallback — join all string values in config
    return Object.values(module.config)
      .filter(v => typeof v === 'string')
      .join(' ')
  }

  private extractExcerpt(modules: any[], term: string): string {
    for (const module of modules) {
      const text = this.extractModuleText(module)
      if (!text) continue

      const lowerText = text.toLowerCase()
      const idx = lowerText.indexOf(term)

      if (idx !== -1) {
        // Extract ~100 chars around the match
        const start = Math.max(0, idx - 40)
        const end = Math.min(text.length, idx + term.length + 60)
        const excerpt = text.slice(start, end)
        return (start > 0 ? '...' : '') + excerpt + (end < text.length ? '...' : '')
      }
    }

    return ''
  }
}

export interface SearchResult {
  pageId: string
  title: string
  slug: string
  excerpt: string
  score: number
}