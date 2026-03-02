'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

const EditModeContext = createContext<{
  editMode: boolean
  toggleEditMode: () => void
}>({ editMode: false, toggleEditMode: () => {} })

export function EditModeProvider({ children }: { children: ReactNode }) {
  const [editMode, setEditMode] = useState(false)
  return (
    <EditModeContext.Provider value={{ editMode, toggleEditMode: () => setEditMode(p => !p) }}>
      {children}
    </EditModeContext.Provider>
  )
}

export function useEditMode() {
  return useContext(EditModeContext)
}