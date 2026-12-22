import { useEffect, useRef, useState } from 'react'
import { CARD_BY_ID } from '../data/catalog'
import { ARIA } from '../data/letters'
import { layersOf, splitIntoCards, useMission, type TextLayer } from '../game/mission'
import { markOpeningShown, prefersReducedMotion, type OpeningMode } from '../game/opening'
import { VERONA_M1, veronaOf } from '../game/verona'
import { useGame } from './GameContext'
import { Portrait } from './Insignia'
import { CardedText } from './StoryPlayer'
import './opening.css'

/** Where the player goes when the opening closes. */
export type OpeningExit = 'story' | 'home'

type Step = 'parade' | 'door' | 'table' | 'seal' | 'open' | 'quill' | 'puff' | 'read'

/** Step lengths in ms on a phone. The quill step is sized to the text it writes. */
const FULL: Record<Exclude<Step, 'quill' | 'read'>, number> = {
  parade: 4200,
  door: 1400,
  table: 900,
  seal: 1100,
  open: 700,
  puff: 700,
}
const SHORT_DOOR = 1200
const QUILL_MS_PER_CHAR = 38
const QUILL_MAX_MS = 3400

/**
 * Literary figures crossing the screen. Small cropped portraits where the game has art,
 * monograms elsewhere (placeholders); Queen Mab is a silhouette with her face hidden.
 */
const PARADE: { id: string; name: string; src?: string; villain?: boolean; silhouette?: boolean }[] = [
  { id: 'shakespeare', name: CARD_BY_ID.shakespeare?.name ?? 'William Shakespeare', src: '/opening/shakespeare.webp' },
  { id: 'juliet', name: CARD_BY_ID.juliet?.name ?? 'Juliet' },
  { id: 'macbeth', name: CARD_BY_ID.macbeth?.name ?? 'Macbeth', villain: true },
  { id: 'austen', name: CARD_BY_ID.austen?.name ?? 'Jane Austen', src: '/opening/austen.webp' },
  { id: 'hamlet', name: CARD_BY_ID.hamlet?.name ?? 'Hamlet', src: '/opening/hamlet.webp' },
  { id: 'mab', name: 'Queen Mab', villain: true, silhouette: true },
  { id: 'quixote', name: CARD_BY_ID.quixote?.name ?? 'Don Quixote', src: '/opening/quixote.webp' },
]

/** The letter on the table: Aria's first words, the current mission letter, or her reply after a clear. */
function useOpeningLetter(): { text: TextLayer | null; exit: OpeningExit; skipExit: OpeningExit; cta: string } {
  const { state } = useGame()
  const { mission } = useMission(VERONA_M1)
  const verona = veronaOf(state)
  const cleared = verona.clearedMissions.includes(VERONA_M1)
  const screens = mission?.screens ?? []
  if (cleared) {
    const reply = screens.find((screen) => screen.type === 'cleared')?.letter?.body ?? null
    return { text: reply, exit: 'home', skipExit: 'home', cta: 'Enter the library' }
  }
  if (verona.introDone) {
    const letter = screens.find((screen) => screen.type === 'letter')?.body ?? null
    return { text: letter, exit: 'story', skipExit: 'home', cta: 'Continue Mission 1' }
  }
  const aria = screens.find((screen) => screen.speaker === ARIA.name && screen.lines?.length)?.lines?.[0] ?? null
  // New players (tutorial not finished) go into the tutorial even when they skip.
  return { text: aria, exit: 'story', skipExit: 'story', cta: verona.currentScreenId ? 'Continue' : 'Begin' }
}

function speechLang(key: 'ko' | 'modernEn' | 'original'): string {
  return key === 'ko' ? 'ko-KR' : 'en-GB'
}

/** Browser speech for now; a recorded voice can replace it later. */
function useReadAloud() {
  const [speaking, setSpeaking] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  useEffect(() => () => {
    if (supported) window.speechSynthesis.cancel()
  }, [supported])
  return {
    supported,
    speaking,
    blocked,
    speak(text: string, lang: string) {
      if (!supported) return
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = lang
      utterance.rate = 0.92
      utterance.onstart = () => {
        setSpeaking(true)
        setBlocked(false)
      }
      utterance.onend = () => setSpeaking(false)
      // Most browsers refuse speech before the first tap; the Read aloud button then starts it.
      utterance.onerror = (event) => {
        setSpeaking(false)
        if (event.error === 'not-allowed') setBlocked(true)
      }
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
    },
    stop() {
      if (supported) window.speechSynthesis.cancel()
      setSpeaking(false)
    },
  }
}

function QuillGlyph() {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <path d="M44 4C30 6 16 16 10 34l4 2C18 24 28 14 44 4z" fill="#f4ead2" stroke="#b8924a" strokeWidth="1.5" />
      <path d="M10 34 6 44" stroke="#b8924a" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 28c6-8 14-14 24-20" stroke="#b8924a" strokeWidth="1" fill="none" />
    </svg>
  )
}

export function Opening({ mode, onDone }: { mode: OpeningMode; onDone: (exit: OpeningExit) => void }) {
  const { displayProficiency } = useGame()
  const [reduced] = useState(prefersReducedMotion)
  const [step, setStep] = useState<Step>(reduced ? 'read' : mode === 'full' ? 'parade' : 'door')
  const [written, setWritten] = useState(0)
  const letter = useOpeningLetter()
  const voice = useReadAloud()
  const spokeRef = useRef(false)

  // The quill writes the first card of the letter in the player's first layer.
  const firstLayer = letter.text ? layersOf(letter.text, displayProficiency)[0] : null
  const fullLayer = firstLayer?.value ?? ''
  const firstCard = letter.text ? layersOf(splitIntoCards(letter.text)[0], displayProficiency)[0]?.value ?? '' : ''
  const quillMs = Math.min(QUILL_MAX_MS, Math.max(900, firstCard.length * QUILL_MS_PER_CHAR))

  useEffect(() => {
    markOpeningShown()
  }, [])

  useEffect(() => {
    let timer: number | undefined
    const after = (ms: number, next: Step) => {
      timer = window.setTimeout(() => setStep(next), ms)
    }
    if (step === 'parade') after(FULL.parade, 'door')
    else if (step === 'door') after(mode === 'full' ? FULL.door : SHORT_DOOR, mode === 'full' ? 'table' : 'read')
    else if (step === 'table') after(FULL.table, 'seal')
    else if (step === 'seal') after(FULL.seal, 'open')
    else if (step === 'open') after(FULL.open, 'quill')
    else if (step === 'quill' && firstCard) after(quillMs + 400, 'puff')
    else if (step === 'puff') after(FULL.puff, 'read')
    return () => window.clearTimeout(timer)
  }, [step, mode, firstCard, quillMs])

  // Typewriter for the quill step.
  useEffect(() => {
    if (step !== 'quill' || !firstCard) return
    const started = performance.now()
    const id = window.setInterval(() => {
      const share = Math.min(1, (performance.now() - started) / quillMs)
      setWritten(Math.round(share * firstCard.length))
      if (share >= 1) window.clearInterval(id)
    }, 40)
    return () => window.clearInterval(id)
  }, [step, firstCard, quillMs])

  // The letter reads itself aloud once it is written.
  useEffect(() => {
    if (step !== 'read' || !firstLayer || spokeRef.current) return
    spokeRef.current = true
    voice.speak(fullLayer, speechLang(firstLayer.key))
  }, [step, firstLayer, fullLayer, voice])

  const close = (exit: OpeningExit) => {
    voice.stop()
    onDone(exit)
  }
  const letterVisible = step !== 'parade' && step !== 'door'
  const sealed = step === 'table' || step === 'seal'

  return (
    <div className={`opening opening-${mode} step-${step} ${reduced ? 'reduced' : ''}`} role="dialog" aria-modal="true" aria-label="Opening">
      <button type="button" className="text-btn opening-skip" onClick={() => close(letter.skipExit)}>
        Skip
      </button>

      {step === 'parade' && (
        <div className="opening-parade" aria-label="Literary figures pass by">
          <p className="opening-title">
            <span className="kicker">The</span> Literary Kingdoms
          </p>
          {PARADE.map((figure, index) => (
            <span
              key={figure.id}
              className={`parade-figure ${figure.villain ? 'villain' : ''} ${figure.silhouette ? 'silhouette' : ''}`}
              style={{ ['--i' as string]: index, ['--row' as string]: index % 3 }}
            >
              {figure.silhouette ? <span className="silhouette-shape" aria-hidden="true" /> : <Portrait src={figure.src} name={figure.name} />}
              <small>{figure.name}</small>
            </span>
          ))}
        </div>
      )}

      {step !== 'parade' && (
        <div className="opening-room">
          <div className="room-table" aria-hidden="true" />
          {(step === 'door' || (mode === 'full' && step === 'table')) && !reduced && (
            <div className="room-door" aria-hidden="true">
              <span className="door-panel left" />
              <span className="door-panel right" />
            </div>
          )}
          {letterVisible || mode === 'short' ? (
            <article className={`opening-letter parchment letter-sheet story-letter ${sealed ? 'sealed' : 'unsealed'}`} aria-live="polite">
              <header className="story-letter-head">
                <span className={`wax-seal seal-professor ${step === 'seal' ? 'breaking' : ''}`} aria-hidden="true" />
                <div>
                  <p className="kicker">A letter on your table</p>
                  <h2>{ARIA.name}</h2>
                </div>
              </header>
              {step === 'seal' && <span className="smoke smoke-seal" aria-hidden="true" />}
              {(step === 'quill' || step === 'puff') && (
                <p className="opening-writing story-line-text" lang={firstLayer?.key === 'ko' ? 'ko' : 'en'}>
                  {firstCard.slice(0, step === 'puff' ? firstCard.length : written)}
                  {step === 'quill' && (
                    <span className="talking-quill" aria-label="The Talking Quill writes">
                      <QuillGlyph />
                    </span>
                  )}
                  {step === 'puff' && <span className="smoke smoke-quill" aria-hidden="true" />}
                </p>
              )}
              {step === 'read' && (letter.text ? <CardedText text={letter.text} level={displayProficiency} /> : <p className="story-loading">…</p>)}
            </article>
          ) : null}
        </div>
      )}

      {step === 'read' && (
        <footer className="opening-actions">
          {voice.supported && letter.text && firstLayer && (
            <button
              type="button"
              className="btn ghost opening-voice"
              onClick={() => (voice.speaking ? voice.stop() : voice.speak(fullLayer, speechLang(firstLayer.key)))}
            >
              {voice.speaking ? 'Stop reading' : 'Read aloud'}
            </button>
          )}
          <button type="button" className="btn gold story-primary" onClick={() => close(letter.exit)}>
            <strong>{letter.cta}</strong>
          </button>
          {letter.exit === 'story' && (
            <button type="button" className="text-btn" onClick={() => close('home')}>
              Later
            </button>
          )}
        </footer>
      )}
    </div>
  )
}

