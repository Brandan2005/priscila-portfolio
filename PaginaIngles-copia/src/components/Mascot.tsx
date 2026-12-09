/* Pimbi, la mascota de PMB English: un globo de diálogo con ganas de hablar. */
import { useId } from 'react'

export type Mood = 'happy' | 'talk' | 'wow' | 'think' | 'sleep'

export function Mascot({ mood = 'happy', size = 96, still }: { mood?: Mood; size?: number; still?: boolean }) {
  const id = `pimbi${useId().replace(/:/g, '')}`
  return (
    <svg className={`pimbi ${still ? '' : 'alive'} ${mood}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Pimbi">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd25e" />
          <stop offset="1" stopColor="#f2a81d" />
        </linearGradient>
      </defs>
      <ellipse className="pimbi-shadow" cx="60" cy="113" rx="30" ry="5" fill="#000" opacity=".14" />
      <g className="pimbi-body">
        <path d="M60 10c28 0 48 18 48 42 0 25-20 43-48 43-5 0-10-.6-14-1.7L26 106c-2 1.3-4.7-.8-3.8-3.1l5-14C18 81 12 67.5 12 52c0-24 20-42 48-42z" fill={`url(#${id})`} />
        <path d="M27 36c5-10 17-16 30-16" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="6" strokeLinecap="round" />
        <g className="pimbi-eyes">
          {mood === 'sleep' ? (
            <path d="M34 50q8 6 16 0M70 50q8 6 16 0" fill="none" stroke="#1d3b36" strokeWidth="5" strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx="42" cy="48" rx={mood === 'wow' ? 8 : 6.5} ry={mood === 'wow' ? 10 : 8.5} fill="#1d3b36" />
              <ellipse cx="78" cy="48" rx={mood === 'wow' ? 8 : 6.5} ry={mood === 'wow' ? 10 : 8.5} fill="#1d3b36" />
              <circle cx="44.5" cy="44.5" r="2.5" fill="#fff" />
              <circle cx="80.5" cy="44.5" r="2.5" fill="#fff" />
            </>
          )}
        </g>
        <circle cx="30" cy="62" r="6" fill="#ea6a45" opacity=".35" />
        <circle cx="90" cy="62" r="6" fill="#ea6a45" opacity=".35" />
        {mood === 'happy' && <path d="M46 66q14 13 28 0" fill="none" stroke="#1d3b36" strokeWidth="5" strokeLinecap="round" />}
        {mood === 'talk' && <ellipse className="pimbi-mouth" cx="60" cy="69" rx="9" ry="7" fill="#7b2d17" />}
        {mood === 'wow' && <ellipse cx="60" cy="71" rx="7" ry="9" fill="#7b2d17" />}
        {mood === 'think' && <path d="M50 70q10-5 20 1" fill="none" stroke="#1d3b36" strokeWidth="5" strokeLinecap="round" />}
        {mood === 'sleep' && <path d="M52 68q8 5 16 0" fill="none" stroke="#1d3b36" strokeWidth="4" strokeLinecap="round" />}
      </g>
    </svg>
  )
}
