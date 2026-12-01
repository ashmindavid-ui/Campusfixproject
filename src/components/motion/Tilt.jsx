import { useRef } from 'react'
import { cn } from '../../lib/utils'

/**
 * Pointer-driven 3D tilt with an optional moving glare highlight.
 * The wrapper should carry the same border radius as the card it wraps
 * so the glare is clipped to the card's corners.
 */
export function Tilt({ children, className, intensity = 7, glare = true, glareColor }) {
  const ref = useRef(null)

  const handleMove = (event) => {
    const node = ref.current
    if (!node) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const rect = node.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    const rotateX = (0.5 - py) * intensity * 2
    const rotateY = (px - 0.5) * intensity * 2

    node.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
      2,
    )}deg)`

    if (glare) {
      node.style.setProperty('--tilt-x', `${(px * 100).toFixed(1)}%`)
      node.style.setProperty('--tilt-y', `${(py * 100).toFixed(1)}%`)
      node.style.setProperty('--tilt-opacity', '1')
    }
  }

  const handleLeave = () => {
    const node = ref.current
    if (!node) return
    node.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)'
    if (glare) node.style.setProperty('--tilt-opacity', '0')
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        'relative transition-transform duration-300 ease-out [transform-style:preserve-3d]',
        className,
      )}
      style={{ '--tilt-opacity': 0 }}
    >
      {children}
      {glare ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: 'var(--tilt-opacity)',
            background: `radial-gradient(420px circle at var(--tilt-x, 50%) var(--tilt-y, 50%), ${
              glareColor || 'rgba(255, 255, 255, 0.28)'
            }, transparent 62%)`,
          }}
        />
      ) : null}
    </div>
  )
}
