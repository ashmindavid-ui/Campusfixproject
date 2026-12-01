import { useEffect, useRef, useState } from 'react'

const easeOut = (t) => 1 - Math.pow(1 - t, 3)

/**
 * Animates a number up from zero once it mounts. Falls back to the final
 * value instantly when the visitor prefers reduced motion.
 */
export function CountUp({
  value = 0,
  duration = 850,
  prefix = '',
  suffix = '',
  className,
  pad = false,
}) {
  const target = Number(value) || 0
  const [display, setDisplay] = useState(target)
  const frame = useRef(0)

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || target === 0 || (typeof document !== 'undefined' && document.hidden)) {
      setDisplay(target)
      return undefined
    }

    const start = performance.now()
    setDisplay(0)

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      setDisplay(Math.round(target * easeOut(progress)))
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }

    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [target, duration])

  return (
    <span className={className}>
      {prefix}
      {pad && display < 10 ? `0${display}` : display}
      {suffix}
    </span>
  )
}
