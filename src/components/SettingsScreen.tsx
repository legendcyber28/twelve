import { useState } from 'react'
import type { DB } from '../types'
import { testGeminiKey } from '../lib/gemini'
import { Card, Label, PrimaryButton, ScreenHeader, SectionTitle, inputClass } from './ui'

type Props = {
  db: DB
  onBack: () => void
  onSaveKey: (key: string | null) => void
  onExport: () => void
  onOpenPlan: () => void
  onDeletePlan: () => void
  onResetAll: () => void
}

function maskKey(key: string): string {
  if (key.length <= 8) return '••••••••'
  return `${key.slice(0, 4)}${'•'.repeat(Math.min(10, key.length - 8))}${key.slice(-4)}`
}

export default function SettingsScreen({
  db,
  onBack,
  onSaveKey,
  onExport,
  onOpenPlan,
  onDeletePlan,
  onResetAll,
}: Props) {
  const saved = db.settings.geminiKey
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(!saved)
  const [status, setStatus] = useState<{ tone: 'ok' | 'error' | 'info'; text: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmDeletePlan, setConfirmDeletePlan] = useState(false)

  async function runTest(key: string) {
    setTesting(true)
    setStatus({ tone: 'info', text: 'Checking the key' })
    const result = await testGeminiKey(key)
    setStatus({ tone: result.ok ? 'ok' : 'error', text: result.message })
    setTesting(false)
  }

  function save() {
    const key = draft.trim()
    if (!key) return
    onSaveKey(key)
    setDraft('')
    setEditing(false)
    setStatus({ tone: 'ok', text: 'Key saved on this device.' })
  }

  function remove() {
    onSaveKey(null)
    setEditing(true)
    setStatus({ tone: 'info', text: 'Key removed. Plans will use the built-in template.' })
  }

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader title="Settings" onBack={onBack} />

      <SectionTitle>Gemini API key</SectionTitle>
      <Card className="p-4">
        {saved && !editing ? (
          <>
            <p className="text-[13px] text-white/85">Key saved on this device</p>
            <p className="mt-1 font-mono text-[12px] text-muted">{maskKey(saved)}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => runTest(saved)}
                disabled={testing}
                className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-white/80 disabled:opacity-50"
              >
                {testing ? 'Testing' : 'Test key'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(true)
                  setStatus(null)
                }}
                className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-white/80"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={remove}
                className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-[#F0907F]"
              >
                Remove
              </button>
            </div>
          </>
        ) : (
          <>
            <Label>Your key</Label>
            <input
              type="password"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Paste your Gemini API key"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} font-mono text-[13px]`}
              aria-label="Gemini API key"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={save}
                disabled={!draft.trim()}
                className="min-h-[44px] flex-1 rounded-xl bg-accent text-[13px] font-semibold text-ink disabled:bg-raised disabled:text-muted"
              >
                Save key
              </button>
              <button
                type="button"
                onClick={() => runTest(draft)}
                disabled={!draft.trim() || testing}
                className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-white/80 disabled:opacity-40"
              >
                {testing ? 'Testing' : 'Test key'}
              </button>
            </div>
          </>
        )}

        {status && (
          <p
            className={`mt-3 text-[12px] leading-relaxed ${
              status.tone === 'error' ? 'text-[#F0907F]' : status.tone === 'ok' ? 'text-accent' : 'text-muted'
            }`}
          >
            {status.text}
          </p>
        )}

        <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
          The key stays in this browser only. It is never written to a file, never included in the JSON
          export and never sent anywhere except Google. Without a key the app still works and uses the
          built-in twelve week plan.
        </p>
      </Card>

      <SectionTitle>Twelve week plan</SectionTitle>
      <Card className="divide-y divide-line">
        <button
          type="button"
          onClick={onOpenPlan}
          className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-[14px]">Open plan</span>
          <span className="max-w-[45%] truncate text-[12px] text-muted">
            {db.plan ? db.plan.resolution : 'No plan'}
          </span>
        </button>
        {db.plan && (
          <div className="px-4 py-3">
            {confirmDeletePlan ? (
              <div className="space-y-2">
                <p className="text-[13px] text-muted">Delete the plan? Goals, habits and check-ins stay.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onDeletePlan}
                    className="min-h-[44px] flex-1 rounded-xl bg-[#F0907F] text-[13px] font-semibold text-[#2A0B06]"
                  >
                    Delete plan
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeletePlan(false)}
                    className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-white/80"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeletePlan(true)}
                className="min-h-[44px] w-full text-left text-[13px] text-white/70"
              >
                Delete plan
              </button>
            )}
          </div>
        )}
      </Card>

      <SectionTitle>Data</SectionTitle>
      <Card className="divide-y divide-line">
        <button
          type="button"
          onClick={onExport}
          className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-[14px]">Export data as JSON</span>
          <span className="text-[12px] text-muted">
            {db.goals.length} goals · {db.habits.length} habits
          </span>
        </button>
        <div className="px-4 py-3">
          {confirmReset ? (
            <div className="space-y-2">
              <p className="text-[13px] leading-relaxed text-muted">
                Reset everything on this device? Plan, goals, habits, check-ins and the saved key will be removed.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onResetAll}
                  className="min-h-[44px] flex-1 rounded-xl bg-[#F0907F] text-[13px] font-semibold text-[#2A0B06]"
                >
                  Reset everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] flex-1 rounded-xl border border-line text-[13px] text-white/80"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] w-full text-left text-[13px] text-[#F0907F]"
            >
              Reset everything
            </button>
          )}
        </div>
      </Card>

      <p className="mt-5 text-[11px] leading-relaxed text-muted">
        Twelve 1.0 · 2027. Data is stored in this browser. Every record carries a user id, createdAt and
        updatedAt so it can move to a hosted database later without a rewrite.
      </p>

      <div className="mt-4">
        <PrimaryButton onClick={onBack}>Done</PrimaryButton>
      </div>
    </div>
  )
}
