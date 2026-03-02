'use client'
import { useEditMode } from '@/app/context/EditModeContext'

export function EditModeGate({ children }: { children: React.ReactNode }) {
  const { editMode } = useEditMode()
  return editMode ? <>{children}</> : null
}