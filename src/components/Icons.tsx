type IconProps = { className?: string }

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function GearIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={1.7}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .32 1.77l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.77-.32 1.6 1.6 0 0 0-.97 1.46V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1.05-1.46 1.6 1.6 0 0 0-1.77.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.6 1.6 0 0 0 4.6 15a1.6 1.6 0 0 0-1.46-.97H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.32-1.77l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.6 1.6 0 0 0 9 4.6a1.6 1.6 0 0 0 .97-1.46V3a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 15 4.6a1.6 1.6 0 0 0 1.77-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.6 1.6 0 0 0 19.4 9c.2.5.66.85 1.2.93H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5.97Z" />
    </svg>
  )
}

export function CheckIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2.6}>
      <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
    </svg>
  )
}

export function ShareIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 15V3.5" />
      <path d="m7.5 8 4.5-4.5L16.5 8" />
      <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  )
}

export function BackIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2}>
      <path d="M15 19 8 12l7-7" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function ChevronIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  )
}

export function DownloadIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 3v12" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M5 19.5h14" />
    </svg>
  )
}

export function PlusIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function TrashIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 7h16" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
      <path d="M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7" />
    </svg>
  )
}

export function TodayIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 8.4V12l2.6 1.7" />
    </svg>
  )
}

export function CalendarIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <rect x="3.6" y="5" width="16.8" height="15.4" rx="2.4" />
      <path d="M8 3v4M16 3v4M3.6 10h16.8" />
    </svg>
  )
}

export function TargetIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function HabitIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 7.5 6.6 10 11 5.5" />
      <path d="M4 17.5 6.6 20 11 15.5" />
      <path d="M14 8h6M14 18h6" />
    </svg>
  )
}

export function ChartIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 20h16" />
      <path d="M7 20v-6M12 20V6M17 20v-9" />
    </svg>
  )
}

export function PauseIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M9.5 5v14M14.5 5v14" />
    </svg>
  )
}

export function PlayIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M7.5 4.8v14.4L19 12 7.5 4.8Z" />
    </svg>
  )
}

export function ArchiveIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} {...base}>
      <rect x="3.6" y="4.5" width="16.8" height="4" rx="1.2" />
      <path d="M5.4 8.5v9a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2v-9" />
      <path d="M10 12.5h4" />
    </svg>
  )
}

export function Logo({ className = '' }: IconProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-[13px] font-bold text-ink">12</span>
      <span className="text-[15px] font-semibold tracking-tight">Twelve</span>
    </div>
  )
}
