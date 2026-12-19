import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-fg text-bg hover:bg-accent',
  secondary: 'bg-card text-fg border border-line hover:bg-card-hover',
  ghost: 'text-muted hover:text-fg hover:bg-card',
  danger: 'bg-loss/15 text-loss hover:bg-loss/25',
}

export function Button({ className, variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 h-10 text-sm font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:opacity-50 cursor-pointer',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
