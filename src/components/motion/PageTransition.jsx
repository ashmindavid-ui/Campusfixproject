import { useLocation } from 'react-router-dom'
import { cn } from '../../lib/utils'

/**
 * Replays a short 3D entrance whenever the route changes.
 *
 * The wrapper uses `animation-fill-mode: backwards` so no transform sticks
 * around after the animation. A persistent transform would become the
 * containing block for `position: fixed` descendants (modals, toasts) and
 * break their placement.
 */
export function PageTransition({ children, variant = 'user', className }) {
  const { pathname } = useLocation()

  return (
    <div
      key={pathname}
      className={cn(
        variant === 'ops' ? 'animate-page-in-ops' : 'animate-page-in',
        className,
      )}
    >
      {children}
    </div>
  )
}
