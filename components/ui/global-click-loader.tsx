'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useGlobalLoading } from '@/contexts/global-loading-context'

export function GlobalClickLoader() {
  const { startLoading, stopLoading } = useGlobalLoading()
  const pathname = usePathname()
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    const handleMouseDown = (event: MouseEvent) => {
      // Don't show loader for navigation elements
      const target = event.target as HTMLElement
      const isNavigation = target.closest('a[href], button[type="submit"], [role="button"], [data-nav], [data-clerk]')

      if (isNavigation) {
        return // Allow navigation clicks to proceed normally
      }

      clearTimer()
      startLoading()
    }

    const handleMouseUp = (event: MouseEvent) => {
      // Don't stop loader for navigation elements
      const target = event.target as HTMLElement
      const isNavigation = target.closest('a[href], button[type="submit"], [role="button"], [data-nav], [data-clerk]')

      if (isNavigation) {
        return // Allow navigation clicks to proceed normally
      }

      clearTimer()
      timerRef.current = window.setTimeout(() => {
        stopLoading()
        timerRef.current = null
      }, 1200)
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mouseup', handleMouseUp)
      clearTimer()
    }
  }, [startLoading, stopLoading])

  useEffect(() => {
    stopLoading()
  }, [pathname, stopLoading])

  return null
}
