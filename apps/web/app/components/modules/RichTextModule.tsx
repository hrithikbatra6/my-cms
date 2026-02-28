interface RichTextConfig {
  content: string
}

export function RichTextModule({ config }: { config: RichTextConfig }) {
  return (
    <div className="prose max-w-none p-4 text-black">
      <p>{config.content}</p>
    </div>
  )
}