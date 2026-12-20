import { useId, type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

const inputClass =
  'w-full h-11 rounded-xl bg-bg border border-line px-3 text-sm text-fg placeholder:text-muted/60 ' +
  'focus:outline-none focus:border-fg/60 aria-invalid:border-loss'

type Common = { label: string; error?: string; hint?: ReactNode }

function Wrapper({ id, label, error, hint, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted">{label}</label>
      {children}
      {error ? <p className="text-xs text-loss">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

export function Field({ label, error, hint, className, ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <input id={id} aria-invalid={!!error} className={cn(inputClass, className)} {...props} />
    </Wrapper>
  )
}

export function SelectField({ label, error, hint, className, children, ...props }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <select id={id} aria-invalid={!!error} className={cn(inputClass, className)} {...props}>{children}</select>
    </Wrapper>
  )
}
