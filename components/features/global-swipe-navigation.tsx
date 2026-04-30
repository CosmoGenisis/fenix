'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export function GlobalSwipeNavigation() {
    const router = useRouter()
    const touchStartX = useRef<number | null>(null)
    const touchEndX = useRef<number | null>(null)

    // Adjust distance needed to trigger a navigation swipe
    const SWIPE_THRESHOLD = 150 

    useEffect(() => {
        const onStart = (e: TouchEvent | MouseEvent) => {
            // Do not capture drag if interacting with clickable/input elements or charts
            const target = e.target as HTMLElement
            if (target.closest('button, input, textarea, a, select, canvas, svg, [role="button"], [role="slider"]')) {
                touchStartX.current = null
                return
            }
            
            touchEndX.current = null
            touchStartX.current = 'touches' in e ? e.targetTouches[0].clientX : (e as MouseEvent).clientX
        }

        const onMove = (e: TouchEvent | MouseEvent) => {
            if (touchStartX.current === null) return
            touchEndX.current = 'touches' in e ? e.targetTouches[0].clientX : (e as MouseEvent).clientX
        }

        const onEnd = () => {
            if (touchStartX.current === null || touchEndX.current === null) {
                touchStartX.current = null
                return
            }

            // Guard against accidental text selection triggers
            if (window.getSelection()?.toString().length) {
                touchStartX.current = null
                touchEndX.current = null
                return
            }

            const distance = touchStartX.current - touchEndX.current
            
            if (distance > SWIPE_THRESHOLD) {
                // Dragged Right-to-Left -> Move Forward
                router.forward()
            } else if (distance < -SWIPE_THRESHOLD) {
                // Dragged Left-to-Right -> Move Backward
                router.back()
            }

            touchStartX.current = null
            touchEndX.current = null
        }

        // Attach listeners globally
        document.addEventListener('touchstart', onStart, { passive: true })
        document.addEventListener('touchmove', onMove, { passive: true })
        document.addEventListener('touchend', onEnd)
        
        document.addEventListener('mousedown', onStart)
        document.addEventListener('mousemove', onMove)
        document.addEventListener('mouseup', onEnd)

        return () => {
            document.removeEventListener('touchstart', onStart)
            document.removeEventListener('touchmove', onMove)
            document.removeEventListener('touchend', onEnd)
            
            document.removeEventListener('mousedown', onStart)
            document.removeEventListener('mousemove', onMove)
            document.removeEventListener('mouseup', onEnd)
        }
    }, [router])

    return null
}
