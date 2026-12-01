import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

/**
 * Scroll-triggered 3D reveal. Elements hinge up from the bottom of the
 * viewport into place, respecting the user's reduced-motion preference.
 */
export function Reveal({ children, className, delay = 0, y = 26, rotate = 7, once = true }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  const [instant, setInstant] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      setInstant(true)
      setShown(true)
      return undefined
    }

    // Above-the-fold content should never wait on the observer (which can be
    // throttled in background or occluded tabs). Reveal it on mount instead.
    const rect = node.getBoundingClientRect()
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight
    if (rect.top < viewportHeight && rect.bottom > 0) {
      setShown(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true)
            if (once) observer.disconnect()
          } else if (!once) {
            setShown(false)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once])

  return (
    <div
      ref={ref}
      className={cn('will-change-transform', className)}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown
          ? 'perspective(1400px) translate3d(0, 0, 0) rotateX(0deg)'
          : `perspective(1400px) translate3d(0, ${y}px, 0) rotateX(${rotate}deg)`,
        transformOrigin: 'center bottom',
        transition: instant
          ? 'none'
          : 'opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), transform 800ms cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: instant ? '0ms' : `${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}
