import { useRef, useState } from 'react'
import { downloadSave, parseSaveFile, summarizeSave, type SaveSummary } from '../game/saveFile'
import type { GameState } from '../types'
import { useOnline } from '../online/OnlineContext'
import { useGame } from './GameContext'

function summaryLine(summary: SaveSummary): string {
  return `Lv. ${summary.level} · ${summary.xp.toLocaleString()} XP · ${summary.sentences} sentences · ${summary.story}`
}

function timeLabel(ms: number): string {
  if (!ms) return 'unknown time'
  return new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/** Profile → Your save: export and import a save file, and the optional online save. */
export function SaveSection() {
  const { state, replaceSave } = useGame()
  const online = useOnline()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ save: GameState; summary: SaveSummary } | null>(null)
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  const onFile = async (file: File | undefined) => {
    setMessage(null)
    setPending(null)
    if (!file) return
    if (file.size > 2_000_000) {
      setMessage({ tone: 'error', text: 'This file is too large to be a save. Nothing was changed.' })
      return
    }
    const result = parseSaveFile(await file.text())
    if (!result.ok) setMessage({ tone: 'error', text: result.error })
    else setPending({ save: result.save, summary: result.summary })
  }

  return (
    <section className="panel save-section" aria-label="Your save">
      <h2 className="section-label">Your save</h2>
      <p className="muted">Your progress is saved on this device. Keep a copy as a file, or move it to another device.</p>
      <div className="save-actions">
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            downloadSave(state)
            setMessage({ tone: 'ok', text: 'Save file downloaded.' })
          }}
        >
          Export save
        </button>
        <button type="button" className="btn ghost" onClick={() => fileInput.current?.click()}>
          Import save
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="import-save"
          onChange={(event) => {
            void onFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
      {pending && (
        <div className="save-confirm" role="alertdialog" aria-label="Replace this save?">
          <strong>Replace the save on this device?</strong>
          <dl>
            <div>
              <dt>Now</dt>
              <dd>{summaryLine(summarizeSave(state))}</dd>
            </div>
            <div>
              <dt>From the file</dt>
              <dd>{summaryLine(pending.summary)}</dd>
            </div>
          </dl>
          <p className="muted">A backup of the current save is kept on this device.</p>
          <div className="save-actions">
            <button
              type="button"
              className="btn gold"
              onClick={() => {
                replaceSave(pending.save)
                setPending(null)
                setMessage({ tone: 'ok', text: 'Save imported.' })
              }}
            >
              Replace
            </button>
            <button type="button" className="btn ghost" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {message && (
        <p className={`save-message ${message.tone}`} role="status">
          {message.text}
        </p>
      )}
      {online.enabled && <OnlineBlock />}
    </section>
  )
}

const STATUS_TEXT: Record<string, string> = {
  starting: 'Connecting…',
  syncing: 'Saving online…',
  synced: 'Saved online',
  offline: 'Offline. Your progress is safe on this device and will be saved online when you reconnect.',
  conflict: 'Two different saves found. Choose one to keep.',
  error: 'Could not reach the online save. Your progress is safe on this device.',
}

function OnlineBlock() {
  const online = useOnline()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(false)
  if (!online.user) {
    return (
      <div className="online-block">
        <h3>Online save (optional)</h3>
        <p className="muted">Sign in to continue on another device. You can always play without an account.</p>
        <button type="button" className="btn gold" onClick={online.openPrivacy} disabled={online.status === 'starting'}>
          {online.status === 'starting' ? 'Connecting…' : 'Save online'}
        </button>
      </div>
    )
  }
  return (
    <div className="online-block signed-in">
      <h3>Online save</h3>
      <p>
        Signed in as <strong>{online.user.email ?? 'your account'}</strong>
      </p>
      <p className={`online-status ${online.status}`} role="status">
        {STATUS_TEXT[online.status] ?? ''}
        {online.status === 'synced' && online.lastSyncedAt ? ` · ${timeLabel(online.lastSyncedAt)}` : ''}
      </p>
      <label className="consent-toggle">
        <input type="checkbox" checked={online.consent} onChange={(event) => void online.setConsent(event.target.checked)} />
        <span>Allow my game data to be used for language-learning research (optional)</span>
      </label>
      <div className="save-actions">
        <button type="button" className="btn ghost" onClick={() => void online.signOut()}>
          Sign out
        </button>
        {!confirmDelete ? (
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setDeleteError(false)
              setConfirmDelete(true)
            }}
          >
            Delete my account
          </button>
        ) : (
          <span className="delete-confirm">
            Delete your account, online save and translation suggestions? This cannot be undone. Your save on this device stays.
            <button
              type="button"
              className="btn ghost"
              disabled={deleting}
              onClick={() => {
                setDeleting(true)
                setDeleteError(false)
                online
                  .deleteAccount()
                  .then(() => setConfirmDelete(false))
                  .catch(() => setDeleteError(true))
                  .finally(() => setDeleting(false))
              }}
            >
              {deleting ? 'Deleting…' : 'Delete account'}
            </button>
            <button type="button" className="text-btn" onClick={() => setConfirmDelete(false)}>
              Cancel
            </button>
          </span>
        )}
      </div>
      {deleteError && (
        <p className="save-message error" role="alert">
          Could not delete your account. Nothing was changed. Please try again.
        </p>
      )}
    </div>
  )
}

/** Shown before sign-in: what is stored, and the separate research opt-in (off by default). */
export function PrivacySheet() {
  const online = useOnline()
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (!online.privacyOpen) return null
  const run = async (action: () => Promise<void>) => {
    setError(null)
    try {
      await action()
    } catch (problem) {
      setError(
        problem instanceof Error && problem.name === 'EmailLimitError'
          ? 'Too many sign-in emails were sent just now. Please try again in a while, or continue with Google.'
          : 'Could not start sign-in. Please try again.',
      )
    }
  }
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Online save and your privacy">
      <div className="modal privacy-sheet">
        <h2>Online save and your privacy</h2>
        <ul>
          <li>Signing in is optional. Without it, your progress stays on this device only.</li>
          <li>If you sign in, we keep your sign-in email and your game save, so you can continue on another device.</li>
          <li>Translation suggestions you send to Master Aria are kept with your account.</li>
          <li>Nothing else is collected. No ads, and your data is not sold or shared.</li>
          <li>You can delete your account and online data at any time in Profile.</li>
        </ul>
        <p className="privacy-link">
          <a href="/privacy.html" target="_blank" rel="noopener">
            Read the full privacy page
          </a>
        </p>
        <label className="consent-toggle">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>Allow my game data to be used for language-learning research. This is a separate choice and is off unless you tick it.</span>
        </label>
        {sent ? (
          <p className="save-message ok" role="status">
            Check your email for a sign-in link, then open it on this device.
          </p>
        ) : (
          <div className="sign-in-options">
            <button type="button" className="btn gold" onClick={() => void run(() => online.signInWithGoogle(consent))}>
              Continue with Google
            </button>
            <form
              className="email-sign-in"
              onSubmit={(event) => {
                event.preventDefault()
                if (!email.includes('@')) {
                  setError('Please enter your email address.')
                  return
                }
                void run(async () => {
                  await online.signInWithEmail(email.trim(), consent)
                  setSent(true)
                })
              }}
            >
              <label>
                <span>Or get a sign-in link by email</span>
                <input type="email" value={email} autoComplete="email" placeholder="you@example.com" onChange={(event) => setEmail(event.target.value)} />
              </label>
              <button type="submit" className="btn ghost">
                Email me a link
              </button>
            </form>
          </div>
        )}
        {error && (
          <p className="save-message error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="text-btn" onClick={online.closePrivacy}>
          Play without an account
        </button>
      </div>
    </div>
  )
}

/** Both devices changed and the saves differ a lot: the player chooses. */
export function ConflictSheet() {
  const online = useOnline()
  const conflict = online.conflict
  if (!conflict) return null
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Choose a save">
      <div className="modal conflict-sheet">
        <h2>Which save do you want to keep?</h2>
        <p className="muted">This device and your online save are different. The one you don't keep is backed up on this device.</p>
        <div className="conflict-options">
          <button type="button" className="conflict-option" onClick={() => void online.resolveConflict('device')}>
            <strong>This device</strong>
            <span>{summaryLine(conflict.device)}</span>
            <small>Saved {timeLabel(conflict.device.savedAt)}</small>
          </button>
          <button type="button" className="conflict-option" onClick={() => void online.resolveConflict('online')}>
            <strong>Online save</strong>
            <span>{summaryLine(conflict.online)}</span>
            <small>Saved {timeLabel(conflict.online.savedAt)}</small>
          </button>
        </div>
      </div>
    </div>
  )
}

/** Signed-in players can suggest a better translation for a letter from Master Aria. */
export function SuggestTranslation({ lineId }: { lineId: string }) {
  const online = useOnline()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [reason, setReason] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  if (!online.enabled || !online.user) return null
  if (state === 'sent') return <p className="save-message ok">Thank you. Master Aria will read your suggestion.</p>
  if (!open) {
    return (
      <button type="button" className="text-btn suggest-open" onClick={() => setOpen(true)}>
        Suggest a better translation
      </button>
    )
  }
  return (
    <form
      className="suggest-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim()) return
        setState('sending')
        online
          .suggest({ lineId, suggestion: text.trim().slice(0, 2000), reason: reason.trim().slice(0, 1000) })
          .then(() => setState('sent'))
          .catch(() => setState('error'))
      }}
    >
      <label>
        <span>Your translation</span>
        <textarea value={text} maxLength={2000} rows={3} onChange={(event) => setText(event.target.value)} />
      </label>
      <label>
        <span>Why? (optional)</span>
        <input value={reason} maxLength={1000} onChange={(event) => setReason(event.target.value)} />
      </label>
      <div className="save-actions">
        <button type="submit" className="btn gold" disabled={state === 'sending' || !text.trim()}>
          Send to Master Aria
        </button>
        <button type="button" className="text-btn" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
      {state === 'error' && <p className="save-message error">Could not send. Please try again.</p>}
    </form>
  )
}
