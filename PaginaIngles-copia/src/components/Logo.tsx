import { useId } from 'react'

/* Marca: una escalera que sube dentro de un globo de diálogo. */
export function Logo({ size = 34 }: { size?: number }) {
  const id = `logo${useId().replace(/:/g, '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="PMB English">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd25e" />
          <stop offset="1" stopColor="#f2a81d" />
        </linearGradient>
      </defs>
      <path d="M32 3c16.6 0 29 10.8 29 25.5S48.6 54 32 54c-3 0-5.900-.4-8.5-1L11 60c-1.5.8-3.200-.6-2.700-2.200l3-9.400C6 44 3 36.8 3 28.5 3 13.8 15.400 3 32 3z" fill={`url(#${id})`} />
      <path className="logo-steps" d="M16 41h10v-9h10v-9h11" fill="none" stroke="#1d3b36" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="logo-dot" cx="47" cy="13.5" r="4.5" fill="#d94e28" />
    </svg>
  )
}
