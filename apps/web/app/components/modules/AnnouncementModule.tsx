interface AnnouncementModuleProps {
  config: {
    title: string
    message: string
    type: 'info' | 'warning' | 'success' | 'error'
    dismissible?: boolean
    link?: string
    linkText?: string
  }
}

const TYPE_STYLES: Record<string, {
  container: string
  icon: string
  title: string
  message: string
  link: string
}> = {
  info: {
    container: 'bg-blue-50 border-blue-200 border-l-blue-500',
    icon: 'text-blue-500',
    title: 'text-blue-900',
    message: 'text-blue-700',
    link: 'text-blue-600 hover:text-blue-800',
  },
  warning: {
    container: 'bg-yellow-50 border-yellow-200 border-l-yellow-500',
    icon: 'text-yellow-500',
    title: 'text-yellow-900',
    message: 'text-yellow-700',
    link: 'text-yellow-600 hover:text-yellow-800',
  },
  success: {
    container: 'bg-green-50 border-green-200 border-l-green-500',
    icon: 'text-green-500',
    title: 'text-green-900',
    message: 'text-green-700',
    link: 'text-green-600 hover:text-green-800',
  },
  error: {
    container: 'bg-red-50 border-red-200 border-l-red-500',
    icon: 'text-red-500',
    title: 'text-red-900',
    message: 'text-red-700',
    link: 'text-red-600 hover:text-red-800',
  },
}

const TYPE_ICONS: Record<string, string> = {
  info:    'ℹ',
  warning: '⚠',
  success: '✓',
  error:   '✕',
}

export function AnnouncementModule({ config }: AnnouncementModuleProps) {
  const {
    title,
    message,
    type = 'info',
    link,
    linkText,
  } = config

  const styles = TYPE_STYLES[type] || TYPE_STYLES.info

  return (
    <div className={`border border-l-4 rounded-lg px-5 py-4 ${styles.container}`}>
      <div className="flex items-start gap-3">
        <span className={`text-lg shrink-0 mt-0.5 ${styles.icon}`}>
          {TYPE_ICONS[type] || TYPE_ICONS.info}
        </span>
        <div className="flex-1 min-w-0">
          {title && (
            <p className={`font-semibold text-sm ${styles.title}`}>
              {title}
            </p>
          )}
          {message && (
            <p className={`text-sm mt-0.5 ${styles.message}`}>
              {message}
            </p>
          )}
          {link && (
            
            <a href={link}
              className={`text-xs mt-2 inline-block underline font-medium transition-colors ${styles.link}`}
            >
              {linkText || 'Learn more'}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}