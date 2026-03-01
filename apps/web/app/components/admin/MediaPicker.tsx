'use client'

import { MediaLibrary } from './MediaLibrary'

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

interface MediaPickerProps {
  files: MediaFile[]
  onSelect: (file: MediaFile) => void
  onClose: () => void
}

export function MediaPicker({ files, onSelect, onClose }: MediaPickerProps) {
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-60"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col mx-4">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Select Image</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {files.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No files in media library yet. Upload some files at{' '}
              <a href="/admin/media" className="text-blue-500 underline" target="_blank">
                /admin/media
              </a>{' '}
              first.
            </div>
          ) : (
            <MediaLibrary
              initialFiles={files}
              selectable={true}
              onSelect={onSelect}
            />
          )}
        </div>
      </div>
    </div>
  )
}