/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { ModuleDrawer } from './ModuleDrawer'

interface Module {
  id: string
  moduleType: string
  position: number
  config: any
}

interface AdminModuleWrapperProps {
  module: Module
  pageId: string
  pageSlug: string
  index: number
  totalModules: number
  children: React.ReactNode
}

export function AdminModuleWrapper({
  module,
  pageId,
  pageSlug,
  index,
  totalModules,
  children,
}: AdminModuleWrapperProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  return (
    <>
      <div
        className="relative group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`transition-all ${isHovered ? 'ring-2 ring-blue-400 ring-offset-1 rounded-lg' : ''}`}>
          {children}
        </div>

        {isHovered && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-white shadow-md rounded-lg px-2 py-1 z-10">
            <span className="text-xs text-gray-400 mr-1 font-mono">{module.moduleType}</span>

            <button
              className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
              onClick={() => setEditOpen(true)}
            >
              Edit
            </button>

            {index > 0 && (
              <button
                className="text-xs px-2 py-1 bg-gray-50 text-gray-600 rounded hover:bg-gray-100 transition-colors"
                onClick={() => alert('Reorder — coming in Part 3.3')}
              >
                ↑
              </button>
            )}

            {index < totalModules - 1 && (
              <button
                className="text-xs px-2 py-1 bg-gray-50 text-gray-600 rounded hover:bg-gray-100 transition-colors"
                onClick={() => alert('Reorder — coming in Part 3.3')}
              >
                ↓
              </button>
            )}

            <button
              className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
              onClick={() => alert('Delete — coming in Part 3.3')}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Edit drawer */}
      <ModuleDrawer
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        mode="edit"
        pageId={pageId}
        pageSlug={pageSlug}
        moduleId={module.id}
        moduleType={module.moduleType}
        currentConfig={module.config}
      />
    </>
  )
}