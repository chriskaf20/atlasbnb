import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LISTINGS, REVIEWS, USERS, iso, type Listing, type Review, type User } from './data'

export type Me = { id: 'me'; name: string; email: string; phone: string; city: string; bio: string; work: string; languages: string[]; verified: boolean; joined: number }
export type Wishlist = { id: string; name: string; ids: string[] }
export type Booking = { id: string; listingId: string; start: string; end: string; guests: number; total: number; status: 'confirmed' | 'pending' | 'cancelled'; guestName?: string; created: number; message?: string }
export type Msg = { from: string; text: string; t: number }
export type Thread = { id: string; listingId: string; withId: string; withName: string; messages: Msg[]; unread: boolean }
export type Settings = { currency: 'USD' | 'CDF' | 'EUR'; lang: 'fr' | 'en' | 'sw'; notif: Record<string, boolean>; payout?: string; card?: string }

type State = {
  me: Me | null; wishlists: Wishlist[]; bookings: Booking[]; threads: Thread[]
  myListings: Listing[]; myReviews: Review[]; hostBookings: Booking[]
  blocked: Record<string, string[]>; prices: Record<string, Record<string, number>>; settings: Settings
}

const KEY = 'atlasbnb_v1'
const initial: State = {
  me: null, wishlists: [], bookings: [], threads: [], myListings: [], myReviews: [], hostBookings: [], blocked: {}, prices: {},
  settings: { currency: 'USD', lang: 'fr', notif: { messages: true, reminders: true, promos: false, news: false } },
}
function load(): State { try { const s = localStorage.getItem(KEY); return s ? { ...initial, ...JSON.parse(s) } : initial } catch { return initial } }

// Taux indicatifs (supposition) : à brancher sur une vraie source plus tard
const RATES = { USD: 1, CDF: 2850, EUR: 0.92 }

type Ctx = State & {
  set: (fn: (s: State) => Partial<State>) => void
  authOpen: boolean; setAuthOpen: (b: boolean) => void
  requireAuth: (fn: () => void) => void
  money: (usd: number) => string
  allListings: Listing[]; listing: (id: string) => Listing | undefined
  reviewsFor: (id: string) => Review[]
  isSaved: (id: string) => boolean
  toast: string; notify: (t: string) => void
  saveTarget: string | null; setSaveTarget: (id: string | null) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useStore = () => useContext(C)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load)
  const [authOpen, setAuthOpen] = useState(false)
  const [pending, setPending] = useState<null | (() => void)>(null)
  const [toast, setToast] = useState('')
  const [saveTarget, setSaveTarget] = useState<string | null>(null)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* stockage indisponible */ } }, [s])
  useEffect(() => { if (s.me && pending) { const p = pending; setPending(null); p() } }, [s.me, pending])

  const value = useMemo<Ctx>(() => {
    const allListings = [...s.myListings, ...LISTINGS]
    const sym = { USD: '$', CDF: 'FC', EUR: '€' }[s.settings.currency]
    return {
      ...s,
      set: fn => setS(prev => ({ ...prev, ...fn(prev) })),
      authOpen, setAuthOpen,
      requireAuth: fn => { if (s.me) fn(); else { setPending(() => fn); setAuthOpen(true) } },
      money: usd => {
        const v = Math.round(usd * RATES[s.settings.currency])
        const n = v.toLocaleString('fr-FR')
        return s.settings.currency === 'USD' ? `${sym}${n}` : `${n} ${sym}`
      },
      allListings, listing: id => allListings.find(l => l.id === id),
      reviewsFor: id => [...s.myReviews.filter(r => r.listingId === id), ...REVIEWS.filter(r => r.listingId === id)],
      isSaved: id => s.wishlists.some(w => w.ids.includes(id)),
      toast, notify: t => { setToast(t); setTimeout(() => setToast(''), 2600) },
      saveTarget, setSaveTarget,
    }
  }, [s, authOpen, toast, saveTarget])
  return <C.Provider value={value}>{children}</C.Provider>
}

export function hostOf(id: string): User | undefined {
  const u = USERS.find(x => x.id === id); if (u) return u
  const h = LISTINGS.find(l => l.hostId === id && l.hotel)
  return h && { id, name: h.title, city: h.city + ', RDC', joined: 2026, bio: h.description.split('\n')[0], languages: ['Français', 'Anglais', 'Swahili'], seed: h.seed }
}
export const ratingLabel = (r: number) => r ? r.toFixed(2).replace('.', ',') : 'Nouveau'

export function nightsBetween(a: string, b: string) { return Math.round((+new Date(b) - +new Date(a)) / 864e5) }
export function dateRange(a: string, b: string) { const out: string[] = []; const d = new Date(a); const e = new Date(b); while (d < e) { out.push(iso(d)); d.setDate(d.getDate() + 1) } return out }
export function fmtDate(s: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) { return new Date(s + 'T12:00').toLocaleDateString('fr-FR', opts) }

export function priceBreakdown(l: Listing, start: string, end: string, prices: Record<string, number> = {}) {
  const days = dateRange(start, end)
  const base = days.reduce((t, d) => t + (prices[d] ?? l.price), 0)
  const n = days.length
  const discount = n >= 28 ? Math.round(base * 0.15) : n >= 7 ? Math.round(base * 0.08) : 0
  const sub = base - discount
  const service = Math.round(sub * 0.12)
  return { n, base, discount, cleaning: l.cleaning, service, total: sub + l.cleaning + service }
}
