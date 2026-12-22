import { useState } from 'react'
import type { ClubId } from '../types'

interface InsigniaProps {
  clubId: ClubId
  size?: number
  title?: string
}

export function ClubInsignia({ clubId, size = 28, title }: InsigniaProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    role: 'img' as const,
    'aria-label': title ?? clubId,
  }

  if (clubId === 'cipher') {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" fill="#0d2744" stroke="#4ea3ff" strokeWidth="2.5" />
        <ellipse cx="32" cy="28" rx="16" ry="10" fill="none" stroke="#9fd0ff" strokeWidth="2.4" />
        <circle cx="32" cy="28" r="4.5" fill="#4ea3ff" />
        <circle cx="33.4" cy="26.6" r="1.4" fill="#eaf6ff" />
        <path d="M32 40v8" stroke="#d4af37" strokeWidth="2.4" />
        <circle cx="32" cy="51" r="4.2" fill="none" stroke="#d4af37" strokeWidth="2.2" />
        <path d="M32 51h6" stroke="#d4af37" strokeWidth="2.2" />
      </svg>
    )
  }

  if (clubId === 'echo') {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" fill="#24183d" stroke="#b48cff" strokeWidth="2.5" />
        <path d="M18 24c6 4 6 12 0 16" fill="none" stroke="#dcc8ff" strokeWidth="2.3" />
        <path d="M14 20c10 6 10 18 0 24" fill="none" stroke="#b48cff" strokeWidth="2.1" />
        <path d="M46 24c-6 4-6 12 0 16" fill="none" stroke="#dcc8ff" strokeWidth="2.3" />
        <path d="M50 20c-10 6-10 18 0 24" fill="none" stroke="#b48cff" strokeWidth="2.1" />
        <path d="M32 16c4 8 3 16-2 24 6-2 10-8 10-14 0-5-3-8-8-10z" fill="#f3ead2" />
      </svg>
    )
  }

  if (clubId === 'scales') {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" fill="#3a160f" stroke="#ff7a45" strokeWidth="2.5" />
        <path d="M32 14v28" stroke="#ffc2a3" strokeWidth="2.4" />
        <path d="M18 22h28" stroke="#ffc2a3" strokeWidth="2.4" />
        <path d="M18 22l-6 12h12z" fill="none" stroke="#ff7a45" strokeWidth="2" />
        <path d="M46 22l-6 12h12z" fill="none" stroke="#ff7a45" strokeWidth="2" />
        <path d="M26 46h12l-2 6h-8z" fill="#ff7a45" />
        <path d="M32 10c2 4 1 6-1 8 4-1 6-4 5-8-1 2-2 2-4 0z" fill="#ffd27a" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <circle cx="32" cy="32" r="30" fill="#0d2418" stroke="#3dcc7a" strokeWidth="2.5" />
      <path
        d="M20 40c4-10 10-8 12-16 2 8 8 8 12 2 2 8-2 16-10 18-8 1-14-1-14-4z"
        fill="none"
        stroke="#9be7b8"
        strokeWidth="2.3"
      />
      <circle cx="40" cy="24" r="2.2" fill="#d4af37" />
      <path d="M16 22c8 2 10 8 8 14" fill="none" stroke="#3dcc7a" strokeWidth="1.8" />
      <path d="M48 42c-6-1-10-6-8-12" fill="none" stroke="#3dcc7a" strokeWidth="1.8" />
    </svg>
  )
}

export function NavIcon({ name }: { name: string }) {
  const props = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }
  if (name === 'home') {
    return (
      <svg {...props}>
        <path d="M4 11.5 12 4l8 7.5" />
        <path d="M7 10.5V20h10v-9.5" />
      </svg>
    )
  }
  if (name === 'persons' || name === 'profile') {
    return (
      <svg {...props}>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8S17.3 15.8 18.5 19" />
      </svg>
    )
  }
  if (name === 'library') {
    return (
      <svg {...props}>
        <path d="M5 5.5h5.5v13H5z" />
        <path d="M13.5 5.5H19v13h-5.5z" />
        <path d="M10.5 7.5h3" />
      </svg>
    )
  }
  if (name === 'lyceum') {
    return (
      <svg {...props}>
        <path d="M4 10 12 5l8 5" />
        <path d="M6 10.5V18h12v-7.5" />
        <path d="M10 18v-4h4v4" />
      </svg>
    )
  }
  if (name === 'mailbox') {
    return (
      <svg {...props}>
        <path d="M4 7.5h16v10H4z" />
        <path d="m4 8 8 6 8-6" />
      </svg>
    )
  }
  if (name === 'clubs') {
    return (
      <svg {...props}>
        <path d="M12 3.5 19 7v5.2c0 4.2-2.8 6.8-7 8.3-4.2-1.5-7-4.1-7-8.3V7z" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <path d="M5 18V10" />
      <path d="M10 18V6" />
      <path d="M15 18v-7" />
      <path d="M20 18V8" />
    </svg>
  )
}

export function BookGlyph({ icon }: { icon: string }) {
  const props = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }
  if (icon === 'skull') {
    return (
      <svg {...props}>
        <circle cx="12" cy="11" r="6" />
        <circle cx="10" cy="11" r="1" fill="currentColor" />
        <circle cx="14" cy="11" r="1" fill="currentColor" />
        <path d="M9 18h6M10 16v2M14 16v2" />
      </svg>
    )
  }
  if (icon === 'heart') {
    return (
      <svg {...props}>
        <path d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
      </svg>
    )
  }
  if (icon === 'lance') {
    return (
      <svg {...props}>
        <path d="M12 3v18" />
        <path d="M8 7h8" />
        <path d="M12 3 9 7h6z" />
      </svg>
    )
  }
  if (icon === 'crown') {
    return (
      <svg {...props}>
        <path d="M4 16 6 8l6 4 6-4 2 8z" />
        <path d="M5 16h14v3H5z" />
      </svg>
    )
  }
  if (icon === 'ship') {
    return (
      <svg {...props}>
        <path d="M4 16h16l-2 4H6z" />
        <path d="M12 4v12" />
        <path d="M12 6c4 1 6 3 6 6H12" />
      </svg>
    )
  }
  if (icon === 'poem') {
    return (
      <svg {...props}>
        <path d="M7 5h10v14H7z" />
        <path d="M9 9h6M9 12h6M9 15h4" />
      </svg>
    )
  }
  if (icon === 'raven') {
    return (
      <svg {...props}>
        <path d="M5 14c3-1 5-4 6-8 3 2 6 3 8 2-1 4-3 7-6 9-3 1-6 0-8-3z" />
        <path d="M14 8c2 0 4 1 5 3" />
      </svg>
    )
  }
  if (icon === 'spark') {
    return (
      <svg {...props}>
        <path d="M12 3v4M12 17v4M4 12h4M16 12h4" />
        <path d="M7 7l2.5 2.5M14.5 14.5 17 17M17 7l-2.5 2.5M9.5 14.5 7 17" />
        <circle cx="12" cy="12" r="2.2" />
      </svg>
    )
  }
  if (icon === 'candle') {
    return (
      <svg {...props}>
        <path d="M12 4c1.4 1.6 1.4 3 0 4.2C10.6 7 10.6 5.6 12 4z" />
        <path d="M10 9h4v11h-4z" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <path d="M5 18c3-1 5-4 6-8 2 3 5 4 8 3-2 4-5 7-9 8-2 .4-4-.2-5-3z" />
    </svg>
  )
}

export function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${value} of ${max} stars`}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className={index < value ? 'star on' : 'star'}>
          {index < value ? '★' : '☆'}
        </span>
      ))}
    </span>
  )
}

export function monogram(name: string): string {
  const parts = name.split(' ').filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Portrait({
  src,
  name,
  className,
}: {
  src?: string
  name: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  if (src && !failed) {
    return <img className={className} src={src} alt={name} onError={() => setFailed(true)} />
  }
  return (
    <div className={`portrait-fallback monogram ${className ?? ''}`} aria-hidden="true">
      <span>{monogram(name)}</span>
    </div>
  )
}
