import { useEffect, useRef, useState } from 'react'
import type { WeekItem } from '../types'
import { CheckIcon } from './Icons'

type Props = {
  item: WeekItem
  onToggle: () => void
  onRename: (title: string) => void
}

export default function WeekCard({ item, onToggle, onRename }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.title)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  useEffect(() => {
    if (!editing) setDraft(item.title)
  }, [item.title, editing])

  function commit() {
    const next = draft.trim().replace(/\s+/g, ' ').slice(0, 80)
    if (next && next !== item.title) {
      onRename(next)
    } else {
      setDraft(item.title)
    }
    setEditing(false)
  }

  function cancel() {
    setDraft(item.title)
    setEditing(false)
  }

  return (
    <li
      className={`rounded-2xl border p-4 transition-colors ${
        item.done ? 'border-accent/30 bg-panel' : 'border-line bg-panel'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-6 min-w-[2.4rem] place-items-center rounded-md bg-raised text-[11px] font-semibold tracking-wide text-muted">
          W{item.week}
        </span>

        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              ref={inputRef}
              value={draft}
              maxLength={80}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  commit()
                }
                if (event.key === 'Escape') {
                  event.preventDefault()
                  cancel()
                }
              }}
              className="w-full rounded-lg border border-accent/50 bg-ink px-2 py-1.5 text-[16px] font-medium leading-snug text-white"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label={`Rename week ${item.week}: ${item.title}`}
              className="block w-full text-left"
            >
              <span
                className={`text-[16px] font-medium leading-snug ${
                  item.done ? 'text-white/55 line-through decoration-white/25' : 'text-white'
                }`}
              >
                {item.title}
              </span>
            </button>
          )}

          <p className={`mt-1.5 text-[13px] leading-snug ${item.done ? 'text-muted/70' : 'text-muted'}`}>
            {item.detail}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={item.done}
          aria-label={`Mark week ${item.week} ${item.done ? 'not done' : 'done'}`}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors ${
            item.done
              ? 'border-accent bg-accent text-ink'
              : 'border-white/15 bg-ink/40 text-transparent active:bg-raised'
          }`}
        >
          <CheckIcon className="h-5 w-5" />
        </button>
      </div>
    </li>
  )
}
