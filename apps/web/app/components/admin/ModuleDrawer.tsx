/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formRegistry, moduleTypeLabels, noConfigModules } from './forms/formRegistry'
import { addModule, updateModule } from '@/app/actions/moduleActions'

interface ModuleDrawerProps {
  isOpen: boolean
  onClose: () => void
  mode: 'add' | 'edit'
  pageId: string
  pageSlug: string
  // For edit mode
  moduleId?: string
  moduleType?: string
  currentConfig?: any
  // For add mode
  position?: number
}

export function ModuleDrawer({
  isOpen,
  onClose,
  mode,
  pageId,
  pageSlug,
  moduleId,
  moduleType: initialModuleType,
  currentConfig,
  position = 0,
}: ModuleDrawerProps) {
  const [selectedType, setSelectedType] = useState(initialModuleType || '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const availableTypes = Object.keys(moduleTypeLabels)
  const ConfigForm = selectedType ? formRegistry[selectedType] : null
  const isNoConfig = selectedType ? noConfigModules.includes(selectedType) : false

  async function handleSubmit(config: any) {
    setIsLoading(true)
    setError('')
    try {
      if (mode === 'add') {
        await addModule(pageId, pageSlug, selectedType, config, position)
      } else if (mode === 'edit' && moduleId) {
        await updateModule(moduleId, pageSlug, config)
      }
      onClose()
    } catch (e) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleNoConfigSubmit() {
    setIsLoading(true)
    setError('')
    try {
      await addModule(pageId, pageSlug, selectedType, {}, position)
      onClose()
    } catch (e) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {mode === 'add' ? 'Add Module' : `Edit ${initialModuleType} Module`}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Module type selector — only shown in add mode */}
          {mode === 'add' && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Module Type</p>
              <div className="grid grid-cols-2 gap-2">
                {availableTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`p-3 text-sm rounded-lg border-2 transition-colors text-left ${
                      selectedType === type
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {moduleTypeLabels[type]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Config form for the selected type */}
          {selectedType && !isNoConfig && ConfigForm && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Configuration</p>
              <ConfigForm
                defaultValues={mode === 'edit' ? currentConfig : undefined}
                onSubmit={handleSubmit}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* No-config modules (like Breadcrumb) just need a confirm button */}
          {selectedType && isNoConfig && (
            <div className="space-y-3">
              <p className="text-sm text-gray-500">
                This module has no configuration — it auto-derives its content from the page.
              </p>
              <button
                onClick={handleNoConfigSubmit}
                disabled={isLoading}
                className="w-full py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Adding...' : 'Add Module'}
              </button>
            </div>
          )}

          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
      </SheetContent>
    </Sheet>
  )
}