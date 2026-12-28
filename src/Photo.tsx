// Illustrations générées (pas de vraies photos dans l'aperçu), remplacées par les photos importées par l'hôte quand il y en a.
import { useId, type CSSProperties } from 'react'
import type { Listing } from './data'

const SKIES = [
  ['#f6c995', '#f9e7cf'],
  ['#9fd2e8', '#e3f3f8'],
  ['#f3a983', '#fbd9c2'],
  ['#b9c7ec', '#eef0fa'],
  ['#a8dcc5', '#e9f7f0'],
]
const WALLS = ['#f4efe6', '#e9ddc9', '#dfe9e4', '#f1e1d6', '#e6e2f0', '#ece7da']
const ACC = ['#c8102e', '#1d4f91', '#c9a227', '#2b2b2b', '#2f5d8a', '#8a4f7d', '#b8902c', '#3b7a3a']

function pick<T>(a: T[], n: number) {
  return a[Math.abs(n) % a.length]
}

export function Photo({
  seed,
  v = 0,
  className,
  style,
}: {
  seed: number
  v?: number
  className?: string
  style?: CSSProperties
}) {
  const sky = pick(SKIES, seed),
    wall = pick(WALLS, seed + v),
    acc = pick(ACC, seed * 3 + v),
    acc2 = pick(ACC, seed + 2)
  // Identifiant unique par instance : la même illustration peut apparaître deux fois sur une page.
  const id = 'g' + useId().replace(/[^\w-]/g, '')
  const kind = v % 5
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
      role="img"
      aria-label="Illustration du logement"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      {kind === 0 && (
        <>
          <rect width="400" height="300" fill={`url(#${id})`} />
          <circle cx={300 - (seed % 5) * 40} cy="70" r="26" fill="#fff6e0" opacity=".9" />
          <path
            d={`M0 ${200 + (seed % 3) * 6} Q100 ${170 + (seed % 4) * 5} 200 195 T400 185 V300 H0Z`}
            fill="#7fae7a"
          />
          <path d="M0 240 Q120 220 260 235 T400 230 V300 H0Z" fill="#5d9360" />
          <g transform={`translate(${110 + (seed % 3) * 10} 120)`}>
            <rect x="0" y="40" width="180" height="90" fill={wall} />
            <path
              d={seed % 2 ? 'M-12 44 L90 0 L192 44Z' : 'M-10 44 L-10 30 L190 30 L190 44Z'}
              fill={acc}
            />
            <rect
              x="20"
              y="62"
              width="34"
              height="30"
              fill="#8fc3d8"
              stroke="#fff"
              strokeWidth="3"
            />
            <rect
              x="126"
              y="62"
              width="34"
              height="30"
              fill="#8fc3d8"
              stroke="#fff"
              strokeWidth="3"
            />
            <rect x="74" y="78" width="32" height="52" fill={acc2} />
          </g>
          {seed % 3 === 0 && (
            <rect x="40" y="250" width="320" height="30" rx="6" fill="#5fb8d6" opacity=".85" />
          )}
          <g fill="#3f7a45">
            <circle cx="60" cy="190" r="26" />
            <circle cx="345" cy="195" r="22" />
          </g>
          <rect x="57" y="200" width="6" height="40" fill="#6b4b2e" />
          <rect x="342" y="205" width="6" height="35" fill="#6b4b2e" />
        </>
      )}
      {kind === 1 && (
        <>
          <rect width="400" height="300" fill={wall} />
          <rect
            x="230"
            y="40"
            width="130"
            height="140"
            fill={`url(#${id})`}
            stroke="#fff"
            strokeWidth="8"
          />
          <rect y="220" width="400" height="80" fill="#c9a77f" />
          <rect x="40" y="160" width="170" height="60" rx="10" fill={acc} />
          <rect x="40" y="140" width="170" height="34" rx="10" fill={acc} opacity=".85" />
          <rect x="70" y="230" width="110" height="10" rx="4" fill="#6b4b2e" />
          <circle cx="300" cy="215" r="20" fill="#3f7a45" />
          <rect x="290" y="225" width="20" height="25" fill={acc2} />
          <rect x="70" y="60" width="90" height="60" fill={acc2} opacity=".35" />
        </>
      )}
      {kind === 2 && (
        <>
          <rect width="400" height="300" fill={wall} />
          <rect y="230" width="400" height="70" fill="#b89470" />
          <rect x="60" y="120" width="12" height="110" fill="#6b4b2e" />
          <rect x="60" y="110" width="280" height="40" rx="8" fill="#6b4b2e" />
          <rect x="70" y="160" width="260" height="60" rx="8" fill="#fff" />
          <rect x="70" y="190" width="260" height="40" rx="6" fill={acc} />
          <rect x="90" y="140" width="70" height="28" rx="10" fill="#f7f3ea" />
          <rect x="240" y="140" width="70" height="28" rx="10" fill="#f7f3ea" />
          <circle cx="200" cy="60" r="18" fill="#fff4d6" />
        </>
      )}
      {kind === 3 && (
        <>
          <rect width="400" height="300" fill={wall} />
          <rect x="0" y="150" width="400" height="80" fill={acc} />
          <rect x="0" y="140" width="400" height="12" fill="#e9e4dc" />
          <rect y="230" width="400" height="70" fill="#d8cbb8" />
          {[0, 1, 2, 3].map(k => (
            <rect key={k} x={30 + k * 95} y="40" width="80" height="60" fill="#fff" stroke="#ddd" />
          ))}
          <rect x="150" y="100" width="100" height="10" fill="#555" opacity=".5" />
          <circle cx="90" cy="130" r="10" fill={acc2} />
          <rect x="260" y="115" width="40" height="25" rx="4" fill="#fff" />
        </>
      )}
      {kind === 4 && (
        <>
          <rect width="400" height="300" fill={`url(#${id})`} />
          <rect y="170" width="400" height="130" fill="#e8dcc6" />
          <rect x="40" y="190" width="320" height="80" rx="12" fill="#4fb3d4" />
          <path
            d="M60 215 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity=".6"
          />
          <rect
            x="320"
            y="60"
            width="8"
            height="120"
            fill="#7a5a36"
            transform="rotate(8 324 120)"
          />
          <g fill="#3f8a4f">
            <ellipse cx="335" cy="60" rx="40" ry="12" />
            <ellipse cx="315" cy="70" rx="30" ry="10" transform="rotate(-30 315 70)" />
          </g>
          <rect x="60" y="140" width="60" height="20" rx="4" fill={acc} />
          <rect x="140" y="140" width="60" height="20" rx="4" fill={acc} />
        </>
      )}
    </svg>
  )
}

/** Photo n° `v` d'un logement : photo de l'hôte si disponible, sinon illustration. */
export function ListingPhoto({
  l,
  v = 0,
}: {
  l: Pick<Listing, 'seed' | 'photos' | 'title'>
  v?: number
}) {
  if (l.photos?.length)
    return (
      <img
        className="lp"
        src={l.photos[v % l.photos.length]}
        alt={v ? '' : l.title}
        loading="lazy"
      />
    )
  return <Photo seed={l.seed + Math.floor(v / 5)} v={v % 5} />
}

export function Avatar({
  name,
  seed = 1,
  size = 40,
}: {
  name: string
  seed?: number
  size?: number
}) {
  const bg = pick(ACC, seed)
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: bg, fontSize: size * 0.42 }}
    >
      {name[0]}
    </span>
  )
}

export function Logo({ size = 30 }: { size?: number }) {
  // Marque originale : un « A » formé d'une boussole/montagne
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="var(--brand)" />
      <circle cx="16" cy="16" r="15" fill="none" stroke="var(--copper)" strokeWidth="2" />
      <path
        d="M8.5 23 L16 7.5 L23.5 23"
        stroke="#fff"
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M11.5 18 H20.5" stroke="var(--blue)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
