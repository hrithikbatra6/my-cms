/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useRef, useTransition } from 'react'
import { uploadMediaFile, deleteMediaFile } from '@/app/actions/mediaActions'

interface MediaFile {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  createdAt: string
  user: { name: string; email: string }
}

interface MediaLibraryProps {
  initialFiles: MediaFile[]
  onSelect?: (file: MediaFile) => void
  selectable?: boolean
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function isImage(mimeType: string) {
  return mimeType.startsWith('image/')
}

export function MediaLibrary({ initialFiles, onSelect, selectable = false }: MediaLibraryProps) {
  const [files, setFiles] = useState<MediaFile[]>(initialFiles)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleUpload(file: File) {
    setIsUploading(true)
    setUploadError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      const newFile = await uploadMediaFile(formData)
      setFiles(prev => [newFile, ...prev])
    } catch (e: any) {
      setUploadError(e.message || 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
    // Reset input so same file can be re-uploaded
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleUpload(file)
  }

  function handleDelete(fileId: string) {
    if (!confirm('Delete this file? This cannot be undone.')) return
    startTransition(async () => {
      await deleteMediaFile(fileId)
      setFiles(prev => prev.filter(f => f.id !== fileId))
    })
  }

  function handleCopyUrl(file: MediaFile) {
    const fullUrl = `http://localhost:3001${file.url}`
    navigator.clipboard.writeText(fullUrl)
    setCopiedId(file.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6">

      {/* Upload area */}
      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
          onChange={handleFileInput}
          className="hidden"
        />
        {isUploading ? (
          <div className="space-y-2">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-gray-500">Uploading...</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-3xl">↑</p>
            <p className="text-sm font-medium text-gray-700">
              Drop a file here or click to upload
            </p>
            <p className="text-xs text-gray-400">
              JPG, PNG, GIF, WebP, PDF — max 10MB
            </p>
          </div>
        )}
      </div>

      {uploadError && (
        <p className="text-red-500 text-sm">{uploadError}</p>
      )}

      {/* File grid */}
      {files.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          No files uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {files.map(file => (
            <div
              key={file.id}
              className={`group relative bg-white rounded-lg border border-gray-200 overflow-hidden transition-all ${
                selectable ? 'cursor-pointer hover:border-blue-400 hover:shadow-md' : ''
              }`}
              onClick={() => selectable && onSelect?.(file)}
            >
              {/* Thumbnail */}
              <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                {isImage(file.mimeType) ? (
                  <img
                    src={`http://localhost:3001${file.url}`}
                    alt={file.originalName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-4xl text-gray-300">📄</div>
                )}
              </div>

              {/* File info */}
              <div className="p-2">
                <p className="text-xs font-medium text-gray-900 truncate" title={file.originalName}>
                  {file.originalName}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatBytes(file.size)}
                </p>
              </div>

              {/* Hover actions — not shown in selectable mode */}
              {!selectable && (
                <div className="absolute top-2 right-2 hidden group-hover:flex flex-col gap-1">
                  <button
                    onClick={e => { e.stopPropagation(); handleCopyUrl(file) }}
                    className="text-xs px-2 py-1 bg-white shadow rounded hover:bg-gray-50 transition-colors"
                    title="Copy URL"
                  >
                    {copiedId === file.id ? '✓' : '⎘'}
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(file.id) }}
                    className="text-xs px-2 py-1 bg-white shadow rounded hover:bg-red-50 text-red-500 transition-colors"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              )}
            {/* Selection overlay */}
            {selectable && (
            <div className="absolute inset-0 z-10 flex items-center justify-center transition-all bg-blue-500/0 group-hover:bg-blue-500/10 pointer-events-none group-hover:pointer-events-auto">
                <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 bg-blue-600 px-3 py-1 rounded">
                Select
                </span>
            </div>
            )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}