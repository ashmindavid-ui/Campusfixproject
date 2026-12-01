import { avatarTone, cn, initials } from '../../lib/utils'

const sizes = {
  xs: 'h-6 w-6 text-[9px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
}

export function Avatar({ name = '', size = 'md', className, ring = false, online = false }) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full font-bold tracking-tight',
          avatarTone(name),
          sizes[size] || sizes.md,
          ring && 'ring-2 ring-white',
        )}
        aria-hidden="true"
      >
        {initials(name)}
      </span>
      {online ? (
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
      ) : null}
    </span>
  )
}
