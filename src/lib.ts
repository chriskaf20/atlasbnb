// Logique métier pure (sans React) : dates, prix, séjours, remboursements, devises, hôtes.
// Importable telle quelle par les tests Node (`npm test`), d'où l'extension .ts dans les imports.
import { LISTINGS, USERS, iso, type Listing, type User } from './data.ts'

/* ---------- Dates ----------
   Une date de séjour est une chaîne « AAAA-MM-JJ ». On la lit toujours à midi, heure locale :
   `new Date('2026-12-20')` serait minuit UTC, soit le 19 décembre à l'ouest de l'UTC (Amériques). */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
export const MAX_NIGHTS = 365

export function parseDay(s: string) {
  return new Date(s + 'T12:00')
}
export function isDay(s: unknown): s is string {
  return typeof s === 'string' && DAY_RE.test(s) && iso(parseDay(s)) === s
}
export function addDays(s: string, n: number) {
  const d = parseDay(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
export function todayISO() {
  return iso(new Date())
}
export function thisYear() {
  return new Date().getFullYear()
}
/** Premier jour du mois courant décalé de `offset` mois. */
export function monthStart(offset = 0) {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + offset, 1)
}
export function nightsBetween(a: string, b: string) {
  return Math.round((+parseDay(b) - +parseDay(a)) / 864e5)
}

/** Nuits du séjour : de `a` inclus à `b` exclu. Vide si une date est invalide. */
export function dateRange(a: string, b: string) {
  const out: string[] = []
  if (!isDay(a) || !isDay(b)) return out
  // Garde-fou : une URL du type ?out=9999-01-01 ne doit pas bloquer le navigateur.
  for (let d = a, k = 0; d < b && k < MAX_NIGHTS * 5; d = addDays(d, 1), k++) out.push(d)
  return out
}

export function fmtDate(
  s: string,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
) {
  return parseDay(s).toLocaleDateString('fr-FR', opts)
}
export function monthLabel(d = new Date()) {
  return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

/* ---------- Paramètres d'URL et texte ---------- */
/** Entier positif lu dans l'URL (0 si absent ou invalide). */
export const int = (v: string | null) => Math.max(0, Math.floor(Number(v ?? 0))) || 0
/** Voyageurs indiqués dans l'URL : adultes + enfants (recherche) ou `guests` (pages logement et réservation). */
export function guestsParam(p: URLSearchParams) {
  return int(p.get('adults')) + int(p.get('children')) || int(p.get('guests'))
}
/** Texte normalisé pour la recherche : sans accents ni majuscules (« ecolodge » trouve « Écolodge »). */
export const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/* ---------- Notes ---------- */
export const ratingLabel = (r: number) => (r ? r.toFixed(2).replace('.', ',') : 'Nouveau')
export function average(xs: number[]) {
  return xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : 0
}

/* ---------- Devises ---------- */
export type Currency = 'USD' | 'CDF' | 'EUR'
// Taux indicatifs (supposition) : à brancher sur une vraie source plus tard
export const RATES: Record<Currency, number> = { USD: 1, CDF: 2850, EUR: 0.92 }
export function formatMoney(usd: number, c: Currency) {
  const n = Math.round(usd * RATES[c]).toLocaleString('fr-FR')
  return c === 'USD' ? `$${n}` : `${n} ${c === 'CDF' ? 'FC' : '€'}`
}

/* ---------- Prix et séjours ---------- */
export const GUEST_FEE = 0.12
export const HOST_FEE = 0.03

export function priceBreakdown(
  l: Pick<Listing, 'price' | 'cleaning'>,
  start: string,
  end: string,
  prices: Record<string, number> = {},
) {
  const days = dateRange(start, end)
  const base = days.reduce((t, d) => t + (prices[d] ?? l.price), 0)
  const n = days.length
  const discount = n >= 28 ? Math.round(base * 0.15) : n >= 7 ? Math.round(base * 0.08) : 0
  const sub = base - discount
  const service = Math.round(sub * GUEST_FEE)
  return {
    n,
    base,
    nightly: n ? Math.round(base / n) : l.price,
    discount,
    cleaning: l.cleaning,
    service,
    total: sub + l.cleaning + service,
  }
}

/** Raison pour laquelle ce séjour ne peut pas être réservé, ou null s'il est valide. */
export function stayError(
  l: Pick<Listing, 'minNights' | 'guests'>,
  start: unknown,
  end: unknown,
  guests: number,
  taken: ReadonlySet<string>,
  today = todayISO(),
): string | null {
  if (!isDay(start) || !isDay(end)) return "Choisissez vos dates d'arrivée et de départ."
  if (start < today) return "La date d'arrivée est déjà passée."
  if (end <= start) return "La date de départ doit suivre la date d'arrivée."
  const n = nightsBetween(start, end)
  if (n > MAX_NIGHTS) return `Les séjours sont limités à ${MAX_NIGHTS} nuits.`
  if (n < l.minNights) return `Séjour minimum de ${l.minNights} nuits.`
  if (dateRange(start, end).some(d => taken.has(d)))
    return 'Certaines de ces nuits ne sont plus disponibles.'
  if (!Number.isInteger(guests) || guests < 1) return 'Indiquez au moins un voyageur.'
  if (guests > l.guests) return `Ce logement accueille ${l.guests} voyageurs maximum.`
  return null
}

/** Montant remboursé selon les conditions d'annulation et le nombre de jours avant l'arrivée. */
export function refundFor(
  cancellation: Listing['cancellation'],
  total: number,
  daysBefore: number,
) {
  if (cancellation === 'flexible') return daysBefore >= 1 ? total : 0
  if (cancellation === 'moderate') return daysBefore >= 5 ? total : Math.round(total / 2)
  return daysBefore >= 7 ? Math.round(total / 2) : 0
}

/* ---------- Hôtes ---------- */
/** Hôte de démonstration, ou fiche « établissement » d'un hôtel réel (sans information inventée). */
export function hostOf(id: string): User | undefined {
  const u = USERS.find(x => x.id === id)
  if (u) return u
  const h = LISTINGS.find(l => l.hostId === id && l.hotel)
  return (
    h && {
      id,
      name: h.title,
      city: h.city + ', RDC',
      joined: thisYear(),
      bio: h.description.split('\n')[0],
      languages: [],
      seed: h.seed,
      hotel: true,
    }
  )
}
