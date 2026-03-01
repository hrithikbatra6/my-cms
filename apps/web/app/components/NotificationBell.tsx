'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '@/app/actions/notificationActions'
import { CreateNotificationForm } from './CreateNotificationForm'


interface Notification {
  id: string
  title: string
  message: string
  type: string
  link?: string
  createdAt: string
  isRead: boolean
  creator: { name: string }
}

const TYPE_STYLES: Record<string, string> = {
  info:    'border-l-blue-400 bg-blue-50',
  warning: 'border-l-yellow-400 bg-yellow-50',
  success: 'border-l-green-400 bg-green-50',
  error:   'border-l-red-400 bg-red-50',
}

const TYPE_ICONS: Record<string, string> = {
  info:    'ℹ',
  warning: '⚠',
  success: '✓',
  error:   '✕',
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

interface NotificationBellProps {
  initialCount: number
  isAdmin: boolean
}

export function NotificationBell({ initialCount, isAdmin }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(initialCount)
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isPending, startTransition] = useTransition()
  const panelRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setShowCreateForm(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Load notifications when panel opens
  useEffect(() => {
    if (!isOpen) return
    setIsLoading(true)
    fetchNotifications().then(data => {
      setNotifications(data)
      setUnreadCount(data.filter((n: Notification) => !n.isRead).length)
      setIsLoading(false)
    })
  }, [isOpen])

  function handleMarkRead(notificationId: string, link?: string) {
    startTransition(async () => {
      await markNotificationRead(notificationId)
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
      if (link) {
        setIsOpen(false)
        router.push(link)
      }
    })
  }

  function handleMarkAllRead() {
    startTransition(async () => {
      await markAllNotificationsRead()
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      setUnreadCount(0)
    })
  }

  return (
    <div ref={panelRef} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-white transition-colors"
        aria-label="Notifications"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1 font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-70 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={isPending}
                  className="text-xs text-blue-500 hover:text-blue-700 transition-colors"
                >
                  Mark all read
                </button>
              )}
              {isAdmin && (
                <button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  + New
                </button>
              )}
            </div>
          </div>

          {/* Create form — admin only */}
          {showCreateForm && isAdmin && (
            <CreateNotificationForm
              onCreated={notification => {
                setNotifications(prev => [{ ...notification, isRead: false }, ...prev])
                setShowCreateForm(false)
              }}
            />
          )}

          {/* Notification list */}
          <div className="max-h-80 overflow-y-auto">
            {isLoading && (
              <div className="py-8 text-center text-gray-400 text-sm">
                Loading...
              </div>
            )}

            {!isLoading && notifications.length === 0 && (
              <div className="py-8 text-center text-gray-400 text-sm">
                No notifications yet.
              </div>
            )}

            {!isLoading && notifications.map(notification => (
              <div
                key={notification.id}
                onClick={() => !notification.isRead && handleMarkRead(notification.id, notification.link)}
                className={`px-4 py-3 border-b border-gray-100 last:border-0 border-l-4 transition-colors ${
                  TYPE_STYLES[notification.type] || TYPE_STYLES.info
                } ${!notification.isRead ? 'cursor-pointer hover:brightness-95' : 'opacity-60'}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-sm mt-0.5 flex-shrink-0">
                    {TYPE_ICONS[notification.type] || TYPE_ICONS.info}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={`text-sm ${!notification.isRead ? 'font-semibold text-gray-900' : 'font-medium text-gray-600'}`}>
                        {notification.title}
                      </p>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {timeAgo(notification.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                      {notification.message}
                    </p>
                    {notification.link && (
                      <p className="text-xs text-blue-500 mt-1 font-mono truncate">
                        {notification.link}
                      </p>
                    )}
                  </div>
                  {!notification.isRead && (
                    <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// // ── Inline Create Form ─────────────────────────────────────

// function CreateNotificationForm({
//   onCreated,
// }: {
//   onCreated: (n: any) => void
// }) {
//   const [title, setTitle] = useState('')
//   const [message, setMessage] = useState('')
//   const [type, setType] = useState('info')
//   const [link, setLink] = useState('')
//   const [targetRole, setTargetRole] = useState('')
//   const [isLoading, setIsLoading] = useState(false)
//   const [error, setError] = useState('')
//   const { createNotification } = require('@/app/actions/notificationActions')

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault()
//     setIsLoading(true)
//     setError('')
//     try {
//       const n = await createNotification({
//         title,
//         message,
//         type,
//         link: link || undefined,
//         roleIds: targetRole ? [targetRole] : [],
//       })
//       onCreated(n)
//     } catch (e: any) {
//       setError(e.message)
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 space-y-3">
//       <p className="text-xs font-medium text-gray-700">New Notification</p>
//       <form onSubmit={handleSubmit} className="space-y-2">
//         <input
//           value={title}
//           onChange={e => setTitle(e.target.value)}
//           placeholder="Title"
//           required
//           className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white"
//         />
//         <textarea
//           value={message}
//           onChange={e => setMessage(e.target.value)}
//           placeholder="Message"
//           required
//           rows={2}
//           className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white resize-none"
//         />
//         <div className="grid grid-cols-2 gap-2">
//           <select
//             value={type}
//             onChange={e => setType(e.target.value)}
//             className="text-xs border border-gray-300 rounded px-2 py-1.5 bg-white"
//           >
//             <option value="info">ℹ Info</option>
//             <option value="warning">⚠ Warning</option>
//             <option value="success">✓ Success</option>
//             <option value="error">✕ Error</option>
//           </select>
//           <input
//             value={targetRole}
//             onChange={e => setTargetRole(e.target.value)}
//             placeholder="Role (blank = all)"
//             className="text-xs border border-gray-300 rounded px-2 py-1.5 bg-white"
//           />
//         </div>
//         <input
//           value={link}
//           onChange={e => setLink(e.target.value)}
//           placeholder="Link (optional, e.g. /p/hr)"
//           className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 bg-white"
//         />
//         {error && <p className="text-xs text-red-500">{error}</p>}
//         <button
//           type="submit"
//           disabled={isLoading}
//           className="w-full py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
//         >
//           {isLoading ? 'Sending...' : 'Send Notification'}
//         </button>
//       </form>
//     </div>
//   )
// }