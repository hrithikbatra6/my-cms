/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { searchPages } from '@/app/actions/searchActions'

interface SearchResult {
  pageId: string
  title: string
  slug: string
  excerpt: string
  score: number
}

export function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const router = useRouter()

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (query.trim().length < 2) {
      setResults([])
      setIsOpen(false)
      return
    }

    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const data = await searchPages(query)
        setResults(data)
        setIsOpen(data.length > 0)
        setSelectedIndex(-1)
      })
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const target = selectedIndex >= 0 ? results[selectedIndex] : results[0]
      if (target) navigateTo(target.slug)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setSelectedIndex(-1)
      inputRef.current?.blur()
    }
  }

  function navigateTo(slug: string) {
    setIsOpen(false)
    setQuery('')
    setResults([])
    router.push(`/p/${slug}`)
  }

  function highlightMatch(text: string, query: string) {
    if (!text || !query) return text
    const idx = text.toLowerCase().indexOf(query.toLowerCase())
    if (idx === -1) return text
    return (
      text.slice(0, idx) +
      `<mark class="bg-yellow-100 text-yellow-900 rounded px-0.5">${text.slice(idx, idx + query.length)}</mark>` +
      text.slice(idx + query.length)
    )
  }

  return (
    <div ref={containerRef} className="relative px-3 py-2">
      <div className="relative">
        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
          ⌕
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) setIsOpen(true) }}
          placeholder="Search pages..."
          className="w-full bg-gray-800 text-gray-200 placeholder-gray-500 text-sm rounded pl-7 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {isPending && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">
            ...
          </span>
        )}
      </div>

      {/* Results dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute left-3 right-3 top-full mt-1 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
          {results.map((result, index) => (
            <button
              key={result.pageId}
              onClick={() => navigateTo(result.slug)}
              className={`w-full text-left px-4 py-3 transition-colors border-b border-gray-100 last:border-0 ${
                index === selectedIndex
                  ? 'bg-blue-50'
                  : 'hover:bg-gray-50'
              }`}
            >
              <p
                className="text-sm font-medium text-gray-900"
                dangerouslySetInnerHTML={{
                  __html: highlightMatch(result.title, query)
                }}
              />
              {result.excerpt && (
                <p
                  className="text-xs text-gray-500 mt-0.5 truncate"
                  dangerouslySetInnerHTML={{
                    __html: highlightMatch(result.excerpt, query)
                  }}
                />
              )}
              <p className="text-xs text-gray-400 mt-0.5 font-mono">
                /p/{result.slug}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}