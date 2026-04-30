'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

interface SidebarVisibilityContextType {
  isSidebarVisible: boolean
  toggleSidebarVisibility: () => void
  setSidebarVisibility: (visible: boolean) => void
}

const SidebarVisibilityContext = createContext<SidebarVisibilityContextType | undefined>(undefined)

export function SidebarVisibilityProvider({ children }: { children: ReactNode }) {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true)

  const toggleSidebarVisibility = () => {
    setIsSidebarVisible(prev => !prev)
  }

  const setSidebarVisibility = (visible: boolean) => {
    setIsSidebarVisible(visible)
  }

  return (
    <SidebarVisibilityContext.Provider value={{ isSidebarVisible, toggleSidebarVisibility, setSidebarVisibility }}>
      {children}
    </SidebarVisibilityContext.Provider>
  )
}

export function useSidebarVisibility() {
  const context = useContext(SidebarVisibilityContext)
  if (context === undefined) {
    throw new Error('useSidebarVisibility must be used within a SidebarVisibilityProvider')
  }
  return context
}
