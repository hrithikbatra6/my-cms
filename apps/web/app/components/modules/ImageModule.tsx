interface ImageModuleProps {
  config: {
    mediaUrl: string
    altText?: string
    caption?: string
    width?: 'full' | 'large' | 'medium' | 'small'
    alignment?: 'left' | 'center' | 'right'
  }
}

const WIDTH_CLASSES: Record<string, string> = {
  full:   'w-full',
  large:  'w-3/4',
  medium: 'w-1/2',
  small:  'w-1/4',
}

const ALIGN_CLASSES: Record<string, string> = {
  left:   'mr-auto',
  center: 'mx-auto',
  right:  'ml-auto',
}

export function ImageModule({ config }: ImageModuleProps) {
  const { mediaUrl, altText, caption, width = 'full', alignment = 'center' } = config

  if (!mediaUrl) {
    return (
      <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center text-gray-400 text-sm">
        No image selected
      </div>
    )
  }

  const widthClass = WIDTH_CLASSES[width] || 'w-full'
  const alignClass = ALIGN_CLASSES[alignment] || 'mx-auto'

  return (
    <figure className={`${widthClass} ${alignClass} block`}>
      <img
        src={mediaUrl.startsWith('http') ? mediaUrl : `http://localhost:3001${mediaUrl}`}
        alt={altText || ''}
        className="w-full rounded-lg"
      />
      {caption && (
        <figcaption className="text-xs text-gray-500 text-center mt-2 italic">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}