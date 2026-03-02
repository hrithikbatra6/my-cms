'use client'

import { useEffect } from 'react'

interface PageViewTrackerProps {
  pageId: string
  accessToken: string
}

export function PageViewTracker({ pageId, accessToken }: PageViewTrackerProps) {
  useEffect(() => {
    // Fire and forget — don't await, don't block rendering
    fetch('http://localhost:3001/api/analytics/view', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ pageId }),
    }).catch(() => {
      // Silently ignore tracking failuresff
    })
  }, [pageId])

  return null
}