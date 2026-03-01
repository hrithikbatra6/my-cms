'use client'

import { useState } from 'react'
import { createNotification } from '@/app/actions/notificationActions'

export function CreateNotificationForm({
  onCreated,
}: {
  onCreated: (n: any) => void
}) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState('info')
  const [link, setLink] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const n = await createNotification({
        title,
        message,
        type,
        link: link || undefined,
        roleIds: targetRole ? [targetRole] : [],
      })
      onCreated(n)
    } catch (e: any) {
      setError(e.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 space-y-3">
      <p className="text-xs font-medium text-gray-700">New Notification</p>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title"
          required
          className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white text-black"
        />
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Message"
          required
          rows={2}
          className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white resize-none text-black"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            className="text-xs border border-gray-300 rounded px-2 py-1.5 bg-white text-black"
          >
            <option value="info">ℹ Info</option>
            <option value="warning">⚠ Warning</option>
            <option value="success">✓ Success</option>
            <option value="error">✕ Error</option>
          </select>
          <input
            value={targetRole}
            onChange={e => setTargetRole(e.target.value)}
            placeholder="Role (blank = all)"
            className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white text-black"
          />
        </div>
        <input
          value={link}
          onChange={e => setLink(e.target.value)}
          placeholder="Link (optional, e.g. /p/hr)"
          className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white text-black"
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? 'Sending...' : 'Send Notification'}
        </button>
      </form>
    </div>
  )
}