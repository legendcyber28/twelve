import { useEffect, useMemo } from 'react'
import type { DB } from '../types'
import { downloadShareCard, shareCardDataUrl } from '../lib/share'
import { CloseIcon, DownloadIcon } from './Icons'

type Props = {
  db: DB
  today: string
  onClose: () => void
}

export default function ShareSheet({ db, today, onClose }: Props) {
  const preview = useMemo(() => shareCardDataUrl(db, today), [db, today])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/80 px-5 pb-6 pt-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Share your progress"
    >
      <div className="flex items-center justify-between">
        <p className="text-[15px] font-semibold">Share card</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close share card"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel text-white/80"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center py-4">
        <img
          src={preview}
          alt="Share card showing your 2027 progress"
          className="max-h-[62vh] w-auto rounded-2xl border border-line"
        />
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => downloadShareCard(db, today)}
          className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[16px] font-semibold text-ink"
        >
          <DownloadIcon className="h-5 w-5" />
          Download image
        </button>
        <p className="text-center text-[12px] text-muted">1080 x 1350 pixels, PNG</p>
      </div>
    </div>
  )
}
