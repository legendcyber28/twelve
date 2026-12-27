import type { ReactNode } from 'react'
import { BackIcon, GearIcon } from './Icons'

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-2xl border border-line bg-panel ${className}`}>{children}</div>
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  onSettings,
  right,
}: {
  title: string
  subtitle?: string
  onBack?: () => void
  onSettings?: () => void
  right?: ReactNode
}) {
  return (
    <header className="flex items-start justify-between gap-3 pt-5">
      <div className="flex min-w-0 items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="-ml-1 grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-panel text-white/80 active:bg-raised"
          >
            <BackIcon className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-[19px] font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-0.5 truncate text-[12px] text-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {right}
        {onSettings && (
          <button
            type="button"
            onClick={onSettings}
            aria-label="Settings"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel text-white/80 active:bg-raised"
          >
            <GearIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </header>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">{children}</h2>
      {action}
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <Card className="px-4 py-6 text-center">
      <p className="text-[15px] font-medium">{title}</p>
      <p className="mx-auto mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  )
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  const safe = Math.max(0, Math.min(100, value))
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-line ${className}`}>
      <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${safe}%` }} />
    </div>
  )
}

export function Pill({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'accent' | 'line' }) {
  const styles =
    tone === 'accent'
      ? 'bg-accent/15 text-accent border-accent/30'
      : tone === 'line'
        ? 'border-line text-white/70'
        : 'bg-raised text-muted border-transparent'
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles}`}>
      {children}
    </span>
  )
}

export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative max-h-[88vh] overflow-y-auto rounded-t-3xl border-t border-line bg-panel px-5 pb-6 pt-4">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg px-2 text-[13px] text-muted"
            aria-label="Close"
          >
            Close
          </button>
        </div>
        <div className="mt-4">{children}</div>
        {footer && <div className="mt-5">{footer}</div>}
      </div>
    </div>
  )
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[12px] font-medium text-muted">{children}</span>
}

export const inputClass =
  'min-h-[48px] w-full rounded-xl border border-line bg-ink px-3.5 py-2.5 text-[15px] text-white placeholder:text-muted/60'

export const selectClass =
  'min-h-[48px] w-full appearance-none rounded-xl border border-line bg-ink px-3.5 py-2.5 text-[15px] text-white'

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[52px] w-full rounded-2xl bg-accent px-4 text-[15px] font-semibold text-ink transition-colors disabled:bg-raised disabled:text-muted ${className}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  onClick,
  className = '',
  danger = false,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[48px] w-full rounded-2xl border border-line px-4 text-[14px] ${
        danger ? 'text-[#F0907F]' : 'text-white/80'
      } active:bg-raised ${className}`}
    >
      {children}
    </button>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  ariaLabel: string
}) {
  return (
    <div className="flex rounded-xl border border-line bg-ink p-1" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`min-h-[40px] flex-1 rounded-lg px-2 text-[13px] font-medium transition-colors ${
            value === option.value ? 'bg-accent text-ink' : 'text-white/70'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-3.5">
      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-1.5 text-[24px] font-semibold leading-none">{value}</p>
      {hint && <p className="mt-1.5 text-[11px] text-muted">{hint}</p>}
    </Card>
  )
}
