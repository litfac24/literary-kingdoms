import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ARIA } from '../data/letters'
import { SKILL_BY_ID, SKILL_TERMS } from '../data/skills'
import { CARD_BY_ID, CARDS } from '../data/catalog'
import { CARD_XP } from '../game/state'
import { layersOf, splitIntoCards, useMission, type Mission, type MissionChoice, type MissionScreen, type TextLayer } from '../game/mission'
import { helixOf, INTRO_LAST_SCREEN, missionLetterId, VERONA_M1, veronaOf, type ScreenCommit } from '../game/verona'
import { hintSeen, isTutorialScreen, markHintSeen, remapIntroScreen, TUTORIAL_SCREENS } from '../game/tutorial'
import type { Helix, ToastItem } from '../types'
import { useGame } from './GameContext'
import { Portrait } from './Insignia'

const LAYER_LABEL = { ko: '한국어', modernEn: 'Modern English', original: 'Shakespeare' } as const
const TERM_RE = new RegExp(`(${SKILL_TERMS.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')

function highlightTerms(text: string): ReactNode {
  const parts = text.split(TERM_RE)
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="skill-word">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

/**
 * Tap to cycle text layers (Lv. 1–9: 한국어 → modern → original; Lv. 10+: original → modern → 한국어).
 * The original layer is labelled "Shakespeare" only when the line has a play source; new game text is "English".
 */
export function LayeredText({ text, level, className }: { text: TextLayer; level: number; className?: string }) {
  const layers = layersOf(text, level)
  const [index, setIndex] = useState(0)
  const current = layers[index % layers.length]
  const cycles = layers.length > 1
  // Narration has no name and its own look; a spoken line gets its speaker's name above it.
  const narration = text.speaker === 'Narrator'
  const speaker = text.speaker && !narration ? <Speaker name={text.speaker} /> : null
  const classes = `${className ?? ''} ${narration ? 'narration-line' : ''}`
  const body = (
    <>
      <span className={`story-line-text layer-${current.key}`} lang={current.key === 'ko' ? 'ko' : 'en'}>
        {level < 10 ? highlightTerms(current.value) : current.value}
      </span>
      <span className="story-line-meta">
        {cycles && <em>{current.key === 'original' && !text.source ? 'English' : LAYER_LABEL[current.key]}</em>}
        {text.source && <em>{text.source === 'Prologue' ? 'Prologue' : `Act ${text.source}`}</em>}
        {cycles && <em className="tap-hint">탭하여 전환 ↻</em>}
      </span>
    </>
  )
  if (!cycles) {
    return (
      <>
        {speaker}
        <p className={`story-line ${classes}`}>{body}</p>
      </>
    )
  }
  return (
    <>
      {speaker}
      <button type="button" className={`story-line tappable ${classes}`} onClick={() => setIndex(index + 1)}>
        {body}
      </button>
    </>
  )
}

/** A speaker's name, large and high-contrast, with a portrait or monogram where the game has one. */
export function Speaker({ name }: { name: string }) {
  const card = CARDS.find((item) => item.name === name)
  const avatar = card ? <Portrait src={card.portrait} name={card.name} /> : name === ARIA.name ? <Portrait name={ARIA.name} /> : null
  return (
    <p className="story-speaker">
      {avatar && <span className="speaker-avatar">{avatar}</span>}
      <span className="speaker-name">{name}</span>
    </p>
  )
}

/** A long line shown as consecutive cards of at most two sentences ("다음" reveals the next card). */
function CardedText({ text, level }: { text: TextLayer; level: number }) {
  const cards = splitIntoCards(text)
  const [index, setIndex] = useState(0)
  const last = index >= cards.length - 1
  return (
    <>
      <LayeredText key={index} text={cards[Math.min(index, cards.length - 1)]} level={level} />
      {!last && (
        <button type="button" className="text-btn card-next" onClick={() => setIndex(index + 1)}>
          다음 ▸ {index + 1}/{cards.length}
        </button>
      )}
    </>
  )
}

/** Primary layer plus the next layer in small type (for buttons). */
function DualLabel({ text, level }: { text: TextLayer; level: number }) {
  const layers = layersOf(text, level)
  return (
    <>
      <strong>{layers[0]?.value}</strong>
      {layers[1] && <small>{layers[1].value}</small>}
    </>
  )
}

export function HelixMeter({ helix, compact = false }: { helix: Helix; compact?: boolean }) {
  const lead = helix.honor === helix.defiance ? 'none' : helix.honor > helix.defiance ? 'honor' : 'defiance'
  const width = 72
  const strand = (phase: number) => {
    const points: string[] = []
    for (let x = 0; x <= width; x += 3) {
      const y = 12 + Math.sin((x / width) * Math.PI * 3 + phase) * 8
      points.push(`${x},${y.toFixed(1)}`)
    }
    return points.join(' ')
  }
  return (
    <div className={`helix-meter ${compact ? 'compact' : ''}`} data-lead={lead} aria-label={`Honor ${helix.honor}, Defiance ${helix.defiance}`}>
      <svg viewBox={`0 0 ${width} 24`} width={width} height={24} aria-hidden="true">
        <polyline className="strand defiance" points={strand(Math.PI)} strokeWidth={1.2 + helix.defiance / 40} />
        <polyline className="strand honor" points={strand(0)} strokeWidth={1.2 + helix.honor / 40} />
      </svg>
      <span className="helix-values">
        <b className="honor">명예 {helix.honor}</b>
        <b className="defiance">저항 {helix.defiance}</b>
      </span>
    </div>
  )
}

function Hearts({ hp }: { hp: number }) {
  return (
    <span className="story-hp" aria-label={`HP ${hp}`}>
      {Array.from({ length: 3 }, (_, index) => (
        <i key={index} className={index < hp ? 'on' : ''}>
          ♥
        </i>
      ))}
    </span>
  )
}

function SkillBelt({ skills, level }: { skills: string[]; level: number }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = openId ? SKILL_BY_ID[openId] : null
  if (skills.length === 0) return null
  return (
    <div className="skill-belt">
      <div className="skill-chips" role="group" aria-label="Skill belt">
        {skills.map((id) => {
          const skill = SKILL_BY_ID[id]
          if (!skill) return null
          return (
            <button key={id} type="button" className={openId === id ? 'on' : ''} onClick={() => setOpenId(openId === id ? null : id)}>
              <strong>{skill.en}</strong>
              <small>{skill.ko}</small>
            </button>
          )
        })}
      </div>
      {open && (
        <div className="skill-detail">
          <p className="skill-effect">{open.effect}</p>
          <LayeredText key={open.id} text={open.line} level={level} />
        </div>
      )}
    </div>
  )
}

interface ScreenProps {
  mission: Mission
  screen: MissionScreen
  nextScreenId: string | null
  level: number
  skills: string[]
  onCommit: (commit: Omit<ScreenCommit, 'missionId' | 'screenId'>) => void
  onScanWrong: () => void
  onFinish: () => void
  barNode: HTMLElement | null
  /** New level reached by clearing the mission, shown inline on the clear screen. */
  levelUp?: number | null
}

/** Renders the screen's buttons into the fixed bottom action bar. */
function Bar({ node, children }: { node: HTMLElement | null; children: ReactNode }) {
  return node ? createPortal(children, node) : null
}

function StageNote({ note, stage, level = 1 }: { note?: string; stage?: TextLayer; level?: number }) {
  if (stage) {
    return (
      <div className="stage-layered">
        <LayeredText text={stage} level={level} className="stage-line" />
      </div>
    )
  }
  if (!note) return null
  return <p className="stage-note">{note}</p>
}

/** A one-time coach mark for a tutorial screen; it is marked seen as soon as it shows. */
function TutorialHint({ screenId, hint, level }: { screenId: string; hint?: TextLayer; level: number }) {
  const [show] = useState(() => Boolean(hint) && !hintSeen(screenId))
  const [open, setOpen] = useState(show)
  useEffect(() => {
    if (show) markHintSeen(screenId)
  }, [show, screenId])
  if (!hint || !open) return null
  const text = level < 10 ? hint.ko : (hint.original ?? hint.ko)
  return (
    <div className="tutorial-hint" role="note">
      <span aria-hidden="true">💡</span>
      <p lang={level < 10 ? 'ko' : 'en'}>{text}</p>
      <button type="button" className="text-btn" onClick={() => setOpen(false)}>
        {level < 10 ? '알겠어요' : 'Got it'}
      </button>
    </div>
  )
}

function NarrationScreen({ screen, nextScreenId, level, onCommit, barNode }: ScreenProps) {
  const [mask, setMask] = useState<string | null>(null)
  const label = screen.action?.label
  const bar = (
      <button
        type="button"
        className="btn gold story-primary"
        onClick={() => onCommit({ nextScreenId, grantSkill: screen.grantSkill, mask: mask ?? undefined })}
      >
        {label ? <DualLabel text={label} level={level} /> : <strong>계속 · Continue</strong>}
      </button>
  )
  return (
    <>
      {screen.titleCard && (
        <div className="title-card">
          <p className="kicker">Romeo and Juliet</p>
          <LayeredText text={screen.titleCard} level={level} className="title-card-line" />
        </div>
      )}
      <StageNote note={screen.note} stage={screen.stage} level={level} />
      {screen.speaker && <Speaker name={screen.speaker} />}
      {(screen.lines ?? []).map((line, index) => (
        <LayeredText key={index} text={line} level={level} />
      ))}
      {screen.maskChoice && (
        <div className="mask-choice" role="group" aria-label="Choose a mask">
          {screen.maskChoice.map((item) => (
            <button key={item} type="button" className={mask === item ? 'on' : ''} onClick={() => setMask(item)}>
              <span aria-hidden="true">{item === 'Moon' ? '☾' : item === 'Falcon' ? '𓅃' : '🦊'}</span>
              {item}
            </button>
          ))}
        </div>
      )}
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

function DialogueScreen({ screen, nextScreenId, level, onCommit, barNode }: ScreenProps) {
  const [chosen, setChosen] = useState<MissionChoice | null>(null)
  const bar = (
      chosen ? (
        <button
          type="button"
          className="btn gold story-primary"
          onClick={() =>
            onCommit({
              nextScreenId,
              helixSet: chosen.helixSet,
              helixShift: chosen.helixShift,
              grantSkill: screen.grantSkill,
            })
          }
        >
          <strong>계속 · Continue</strong>
        </button>
      ) : (
        <p className="bar-hint">선택지를 고르세요 · Choose</p>
      )
  )
  return (
    <>
      <StageNote note={screen.note} stage={screen.stage} level={level} />
      {screen.speaker && <Speaker name={screen.speaker} />}
      {(screen.lines ?? []).map((line, index) => (
        <LayeredText key={index} text={line} level={level} />
      ))}
      {screen.line && <LayeredText text={screen.line} level={level} />}
      <div className="story-choices">
        {(screen.choices ?? []).map((choice) => (
          <button
            key={choice.id}
            type="button"
            className={`choice story-choice ${chosen?.id === choice.id ? 'on' : ''} ${chosen && chosen.id !== choice.id ? 'dim' : ''}`}
            onClick={() => setChosen(choice)}
            aria-pressed={chosen?.id === choice.id}
          >
            <DualLabel text={choice.text} level={level} />
            {choice.text.modernEn && layersOf(choice.text, level)[1]?.key !== 'modernEn' && <small className="choice-gloss">{choice.text.modernEn}</small>}
            {(choice.helixSet || choice.helixShift) && (
              <span className={`strand-tag ${choice.helixShift ?? (choice.helixSet && choice.helixSet.honor > choice.helixSet.defiance ? 'honor' : 'defiance')}`}>
                {(choice.helixShift ?? (choice.helixSet && choice.helixSet.honor > choice.helixSet.defiance ? 'honor' : 'defiance')) === 'honor' ? '명예 Honor' : '저항 Defiance'}
              </span>
            )}
          </button>
        ))}
      </div>
      {chosen && (
        <div className="story-outcome" key={chosen.id}>
          {chosen.result && (
            <>
              <StageNote note={screen.resultNote} />
              <LayeredText text={chosen.result} level={level} className="quill-verse" />
            </>
          )}
          {chosen.ariaHint && (
            <div className="aria-hint">
              <Speaker name={ARIA.name} />
              <LayeredText text={chosen.ariaHint} level={level} />
            </div>
          )}
          {screen.after && (
            <>
              <Speaker name={screen.after.speaker} />
              <LayeredText text={screen.after.line} level={level} />
            </>
          )}
        </div>
      )}
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

function LetterScreen({ screen, nextScreenId, level, onCommit, barNode }: ScreenProps) {
  const cards = screen.body ? splitIntoCards(screen.body) : []
  const [part, setPart] = useState(0)
  const bar =
    part < cards.length - 1 ? (
      <button type="button" className="btn gold story-primary" onClick={() => setPart(part + 1)}>
        <strong>다음 · Next</strong>
        <small>
          {part + 1}/{cards.length}
        </small>
      </button>
    ) : (
      <button type="button" className="btn gold story-primary" onClick={() => onCommit({ nextScreenId, acceptLetter: true })}>
        {screen.action ? <DualLabel text={screen.action.label} level={level} /> : <strong>Accept</strong>}
      </button>
    )
  return (
    <>
    <article className="parchment letter-sheet story-letter">
      <header className="story-letter-head">
        <span className="wax-seal seal-professor" aria-hidden="true" />
        <div>
          <p className="kicker">Mission Letter {screen.tag && <span className="campaign-tag">{screen.tag}</span>}</p>
          <h2>{ARIA.name}</h2>
        </div>
      </header>
      {cards[part] && <LayeredText key={part} text={cards[part]} level={level} />}
    </article>
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

/** Guest names from the Capulet invitation (Romeo and Juliet 1.2). */
const INVITATION = ['Signior Martino', 'County Anselme', 'Mercutio', 'Rosaline', 'Tybalt']

function SkillScreen({ screen, nextScreenId, level, skills, onCommit, barNode }: ScreenProps) {
  const [picking, setPicking] = useState(false)
  const [used, setUsed] = useState(false)
  const [hint, setHint] = useState(false)
  const [found, setFound] = useState(!screen.target)
  const requires = screen.requires ?? ''

  function applySkill(id: string) {
    setPicking(false)
    if (id === requires && skills.includes(requires)) {
      setUsed(true)
      setHint(false)
    } else {
      setHint(true)
    }
  }

  let bar: ReactNode
  if (used && found) {
    bar = (
      <button type="button" className="btn gold story-primary" onClick={() => onCommit({ nextScreenId, grantSkill: screen.grantSkill })}>
        <strong>계속 · Continue</strong>
      </button>
    )
  } else if (used) {
    bar = <p className="bar-hint">초대장에서 {screen.target} 이름을 누르세요 · Tap {screen.target}</p>
  } else {
    bar = (
      <button
        type="button"
        className="btn gold story-primary"
        onClick={() => {
          if (skills.length === 0) setHint(true)
          else setPicking(!picking)
        }}
      >
        <strong>기술 사용 · Use skill</strong>
      </button>
    )
  }

  return (
    <>
      <StageNote note={screen.note} stage={screen.stage} level={level} />
      {screen.speaker && <Speaker name={screen.speaker} />}
      {screen.line && <LayeredText text={screen.line} level={level} />}
      {screen.target && (
        <ul className={`invitation ${used ? 'readable' : 'faded'}`} aria-label="Capulet invitation">
          {INVITATION.map((name) => (
            <li key={name}>
              <button
                type="button"
                disabled={!used}
                className={found && name === screen.target ? 'found' : ''}
                onClick={() => name === screen.target && setFound(true)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {used && !screen.target && <p className="skill-success">✓ {SKILL_BY_ID[requires]?.en} · {SKILL_BY_ID[requires]?.ko}</p>}
      {picking && (
        <div className="skill-picker" role="group" aria-label="Choose a skill">
          {skills.map((id) => (
            <button key={id} type="button" onClick={() => applySkill(id)}>
              <strong>{SKILL_BY_ID[id]?.en}</strong>
              <small>{SKILL_BY_ID[id]?.ko}</small>
            </button>
          ))}
        </div>
      )}
      {hint && screen.hint && (
        <div className="story-hint" role="status">
          <LayeredText text={screen.hint} level={level} />
        </div>
      )}
      {found && screen.after && (
        <div className="story-outcome">
          <Speaker name={screen.after.speaker} />
          <LayeredText text={screen.after.line} level={level} />
        </div>
      )}
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

function ScanScreen({ screen, nextScreenId, level, skills, onCommit, onScanWrong, barNode }: ScreenProps) {
  const evolve = screen.evolveSkill
  const evolved = evolve ? skills.includes(evolve.to) : true
  const [selected, setSelected] = useState<string | null>(null)
  const [missed, setMissed] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const targets = screen.targets ?? []
  const target = targets.find((item) => item.id === selected)

  let bar: ReactNode
  if (!evolved) {
    bar = (
      <button type="button" className="btn gold story-primary" onClick={() => onCommit({ nextScreenId: screen.id, evolveSkill: evolve })}>
        <strong>
          {SKILL_BY_ID[evolve?.from ?? '']?.en ?? 'Torch'} · {SKILL_BY_ID[evolve?.from ?? '']?.ko ?? '횃불'}
        </strong>
        <small>기술 사용 · Use skill</small>
      </button>
    )
  } else if (solved) {
    bar = (
      <button type="button" className="btn gold story-primary" onClick={() => onCommit({ nextScreenId })}>
        <strong>계속 · Continue</strong>
      </button>
    )
  } else if (target) {
    bar = (
      <button
        type="button"
        className="btn gold story-primary"
        onClick={() => {
          if (target.correct) {
            setSolved(true)
          } else {
            onScanWrong()
            setMissed([...missed, target.id])
            setSelected(null)
          }
        }}
      >
        <strong>이 사람이다 · She is the one</strong>
      </button>
    )
  } else {
    bar = <p className="bar-hint">가면 쓴 소녀를 눌러 살피세요 · Tap a masked girl to scan</p>
  }

  return (
    <>
      <StageNote note={screen.note} stage={screen.stage} level={level} />
      {screen.line && <LayeredText text={screen.line} level={level} />}
      {evolved && screen.ariaLine && (
        <div className="aria-hint">
          <Speaker name={ARIA.name} />
          <LayeredText text={screen.ariaLine} level={level} />
        </div>
      )}
      <div className={`scan-hall ${evolved ? 'lit' : 'dark'}`} role="group" aria-label="Masked girls">
        {targets.map((item, index) => {
          const gone = missed.includes(item.id) || (solved && !item.correct)
          const unmasked = solved && item.correct
          return (
            <button
              key={item.id}
              type="button"
              disabled={!evolved || gone || solved}
              className={`scan-figure ${selected === item.id ? 'on' : ''} ${gone ? 'gone' : ''} ${unmasked ? 'unmasked' : ''}`}
              onClick={() => setSelected(item.id)}
              aria-label={`Masked girl ${index + 1}`}
            >
              <span className="figure-mask" aria-hidden="true">
                {unmasked ? '♡' : '🎭'}
              </span>
              <span className="figure-num">{index + 1}</span>
              {(selected === item.id || gone || unmasked) && (
                <span className="figure-label">{layersOf(item.label, level)[0]?.value}</span>
              )}
            </button>
          )
        })}
      </div>
      {target && !solved && (
        <div className="scan-readout" key={target.id}>
          <p className="kicker">{SKILL_BY_ID['examine-body'].en} · {SKILL_BY_ID['examine-body'].ko}</p>
          <LayeredText text={target.label} level={level} />
          <LayeredText text={target.scan} level={level} />
        </div>
      )}
      {missed.length > 0 && !solved && (
        <div className="scan-miss" role="status" key={missed.length}>
          {screen.wrong?.line && <LayeredText text={screen.wrong.line} level={level} />}
          <p>−1 HP · 다시 고르세요.</p>
        </div>
      )}
      {solved && <StageNote note={screen.right?.note} stage={screen.right?.stage} level={level} />}
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

function ClearedScreen({ screen, level, barNode, onFinish, levelUp }: ScreenProps) {
  const rewards = screen.rewards
  const card = rewards?.unlockCard ? CARD_BY_ID[rewards.unlockCard] : null
  const skill = rewards?.skill ? SKILL_BY_ID[rewards.skill] : null
  // Real XP: the mission reward plus the usual card-unlock XP (Juliet's card unlocks with the clear).
  const missionXp = rewards?.xp ?? 0
  const cardXp = card ? CARD_XP : 0
  const bar = (
      <button type="button" className="btn gold story-primary" onClick={onFinish}>
        <strong>계속 · Continue</strong>
      </button>
  )
  return (
    <>
      {screen.title && <LayeredText text={screen.title} level={level} className="cleared-title" />}
      {rewards && (
        <section className="reward-xp" aria-label="XP">
          <p className="kicker">보상 · Rewards</p>
          <dl>
            <div>
              <dt>미션 완료 · Mission</dt>
              <dd>+{missionXp} XP</dd>
            </div>
            {card && (
              <div>
                <dt>{card.name} 카드 · Card</dt>
                <dd>+{cardXp} XP</dd>
              </div>
            )}
            <div className="reward-total">
              <dt>합계 · Total</dt>
              <dd>{missionXp + cardXp} XP</dd>
            </div>
          </dl>
          {levelUp && <p className="reward-level">Level {levelUp} 달성 · Level up</p>}
        </section>
      )}
      {card && (
        <div className="reward-row reward-card">
          <Portrait src={card.portrait} name={card.name} />
          <div className="reward-copy">
            <strong>{card.name} Trump Card</strong>
            <small>{card.role}</small>
          </div>
        </div>
      )}
      {skill && (
        <div className="reward-row">
          <span className="reward-icon" aria-hidden="true">✧</span>
          <div className="reward-copy">
            <strong>
              {skill.en} · {skill.ko}
            </strong>
            <small>{skill.effect}</small>
          </div>
        </div>
      )}
      {screen.letter && (
        <article className="parchment letter-sheet story-letter">
          <header className="story-letter-head">
            <span className="wax-seal seal-professor" aria-hidden="true" />
            <div>
              <p className="kicker">
                Reply {screen.letter.tag && <span className="campaign-tag">{screen.letter.tag}</span>}
              </p>
              <h2>{ARIA.name}</h2>
            </div>
          </header>
          <CardedText text={screen.letter.body} level={level} />
          <small className="mailbox-note">편지함에 읽음으로 보관됨 · Saved to your Mailbox as read</small>
        </article>
      )}
      <Bar node={barNode}>{bar}</Bar>
    </>
  )
}

/** Plays a mission JSON file screen by screen, saving the resume point after every screen. */
export function StoryPlayer({ missionId = VERONA_M1 }: { missionId?: string }) {
  const game = useGame()
  const { state, displayProficiency } = game
  const { mission, error } = useMission(missionId)
  const verona = veronaOf(state)
  const cleared = verona.clearedMissions.includes(missionId)
  const [barNode, setBarNode] = useState<HTMLDivElement | null>(null)
  const [levelUp, setLevelUp] = useState<number | null>(null)
  // Skill news from the last commit, shown in the story flow (never as a pop-up over buttons).
  const [notices, setNotices] = useState<ToastItem[]>([])
  // The screen on display. Kept locally so the cleared screen stays up after progress resets.
  const [localScreenId, setLocalScreenId] = useState<string | null>(
    verona.currentMissionId === missionId ? remapIntroScreen(verona.currentScreenId) : null,
  )

  const screens = mission?.screens ?? []
  const screenId = localScreenId ?? (cleared ? screens[screens.length - 1]?.id : screens[0]?.id) ?? null
  const index = screens.findIndex((item) => item.id === screenId)
  const screen = index >= 0 ? screens[index] : screens[0]
  const nextScreenId = index >= 0 && index + 1 < screens.length ? screens[index + 1].id : null

  useEffect(() => {
    if (mission && !cleared) game.beginMission(missionId, mission.screens[0].id)
  }, [mission])

  useEffect(() => {
    if (screen?.type === 'cleared' && !cleared && screen.rewards) {
      const replyLetterId = screen.letter ? missionLetterId(missionId, screen.id) : undefined
      setLevelUp(game.completeMission(missionId, { xp: screen.rewards.xp, skill: screen.rewards.skill, replyLetterId }))
    }
  }, [screen?.id, cleared])

  useEffect(() => {
    document.querySelector('.story-body')?.scrollTo({ top: 0 })
  }, [screen?.id])

  if (error) {
    return (
      <div className="story-overlay" role="dialog" aria-modal="true">
        <p className="mailbox-empty">미션을 불러오지 못했습니다. Could not load the mission.</p>
        <button type="button" className="btn ghost" onClick={game.closeStory}>
          Back
        </button>
      </div>
    )
  }
  if (!mission || !screen) {
    return (
      <div className="story-overlay" role="dialog" aria-modal="true" aria-busy="true">
        <p className="story-loading">Verona…</p>
      </div>
    )
  }

  const skills = state.skills ?? []
  const props: ScreenProps = {
    mission,
    screen,
    nextScreenId,
    level: displayProficiency,
    skills,
    barNode,
    onCommit: (commit) => {
      const notes = game.commitStoryScreen({ ...commit, missionId, screenId: screen.id })
      setNotices(notes)
      if (missionId === VERONA_M1 && screen.id === INTRO_LAST_SCREEN) {
        // The tutorial ends on Aria's letter: Accept lands on Home, and Mission 1 continues from there.
        game.closeStory()
        game.setScreen('home')
        return
      }
      if (commit.nextScreenId) setLocalScreenId(commit.nextScreenId)
    },
    onScanWrong: game.missScan,
    onFinish: game.finishStory,
    levelUp,
  }
  // The tutorial (first three screens) has its own goal and counter; Mission 1 counts from the screen after it.
  const tutorial = missionId === VERONA_M1 && isTutorialScreen(screen.id)
  const missionScreens = missionId === VERONA_M1 ? screens.filter((item) => !isTutorialScreen(item.id)) : screens
  const stepIndex = tutorial ? TUTORIAL_SCREENS.indexOf(screen.id as (typeof TUTORIAL_SCREENS)[number]) : missionScreens.findIndex((item) => item.id === screen.id)
  const stepCount = tutorial ? TUTORIAL_SCREENS.length : missionScreens.length
  const goal = tutorial
    ? displayProficiency < 10
      ? '목표: Master Aria를 만나라'
      : 'Goal: Meet Master Aria'
    : displayProficiency < 10
      ? `목표: ${mission.title.ko}`
      : `Goal: ${mission.title.original}`
  const progressPct = Math.round(((stepIndex + 1) / stepCount) * 100)

  return (
    <div className="story-overlay" role="dialog" aria-modal="true" aria-label={`Verona · ${mission.title.original}`} data-screen={screen.id} data-type={screen.type}>
      <header className="story-head">
        <div className="story-head-row">
          <button type="button" className="text-btn story-later" onClick={game.closeStory}>
            나중에 · Later
          </button>
          <div className="story-progress" aria-label={`${tutorial ? 'Tutorial' : 'Verona'} ${stepIndex + 1} / ${stepCount}`}>
            <span className="story-progress-track">
              <span style={{ width: `${progressPct}%` }} />
            </span>
            <small>
              {tutorial && <span className="story-progress-label">튜토리얼 </span>}
              {stepIndex + 1}/{stepCount}
            </small>
          </div>
          {screen.type !== 'cleared' && !tutorial ? <Hearts hp={verona.hp} /> : <span />}
        </div>
        <p className="story-goal">{goal}</p>
        <HelixMeter helix={helixOf(state)} compact />
      </header>
      <main className="story-body">
        <section key={screen.id} className={`story-screen story-${screen.type}`}>
          {notices.length > 0 && (
            <ul className="story-notices" role="status">
              {notices.map((item) => (
                <li key={item.id}>
                  <span aria-hidden="true">✧</span> <strong>{item.title}</strong> · {item.detail}
                </li>
              ))}
            </ul>
          )}
          {tutorial && <TutorialHint key={screen.id} screenId={screen.id} hint={screen.tutorialHint} level={displayProficiency} />}
          {screen.type === 'narration' && <NarrationScreen {...props} />}
          {screen.type === 'dialogue' && <DialogueScreen {...props} />}
          {screen.type === 'letter' && <LetterScreen {...props} />}
          {screen.type === 'skill' && (screen.mode === 'scan' ? <ScanScreen {...props} /> : <SkillScreen {...props} />)}
          {screen.type === 'cleared' && <ClearedScreen {...props} />}
        </section>
      </main>
      <footer className="story-bar">
        {!tutorial && <SkillBelt skills={skills} level={displayProficiency} />}
        <div className="story-action" ref={setBarNode} />
      </footer>
    </div>
  )
}

/** Opens a mission letter from the Mailbox (body is read from the lazily loaded mission file). */
export function MissionLetterReader({
  letterId,
  missionId,
  screenId,
  replyOnly = false,
  onClose,
}: {
  letterId: string
  missionId: string
  screenId: string
  replyOnly?: boolean
  onClose: () => void
}) {
  const { state, displayProficiency, acceptMissionLetter } = useGame()
  const { mission } = useMission(missionId)
  const screen = mission?.screens.find((item) => item.id === screenId)
  const body = screen?.body ?? screen?.letter?.body
  const tag = screen?.tag ?? screen?.letter?.tag
  const accepted = state.letters[letterId]?.status === 'replied'
  return (
    <div className="letter-reader mission-letter">
      <header className="letter-reader-head">
        <button type="button" className="text-btn" onClick={onClose}>
          Back to Mailbox
        </button>
        <span className="wax-seal seal-professor" aria-hidden="true" />
        <Portrait name={ARIA.name} />
        <div>
          <p className="kicker">
            {replyOnly ? 'Reply' : 'Mission Letter'} {tag && <span className="campaign-tag">{tag}</span>}
          </p>
          <h2>{ARIA.name}</h2>
          <small>{ARIA.role}</small>
        </div>
      </header>
      <article className="parchment letter-sheet manuscript story-letter">
        {body ? <CardedText text={body} level={displayProficiency} /> : <p className="story-loading">…</p>}
      </article>
      <div className="mission-letter-actions">
        {replyOnly ? (
          <p className="mailbox-note">답장 · Reply — 수락할 필요 없음 · No action needed</p>
        ) : accepted ? (
          <p className="mailbox-note">수락함 · Accepted</p>
        ) : (
          <button type="button" className="btn gold" onClick={() => acceptMissionLetter(letterId)}>
            수락 · Accept
          </button>
        )}
      </div>
    </div>
  )
}

