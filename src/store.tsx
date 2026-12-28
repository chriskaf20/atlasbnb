import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { LISTINGS, REVIEWS, type Listing, type Review } from './data'
import { average, dateRange, formatMoney, type Currency } from './lib'

export type Me = {
  id: 'me'
  name: string
  email: string
  phone: string
  city: string
  bio: string
  work: string
  languages: string[]
  verified: boolean
  joined: number
}
export type Wishlist = { id: string; name: string; ids: string[] }
export type Booking = {
  id: string
  listingId: string
  start: string
  end: string
  guests: number
  total: number
  status: 'confirmed' | 'pending' | 'cancelled'
  guestName?: string
  created: number
  message?: string
}
export type Msg = { from: string; text: string; t: number }
export type Thread = {
  id: string
  listingId: string
  withId: string
  withName: string
  messages: Msg[]
  unread: boolean
}
export type Settings = {
  currency: Currency
  lang: 'fr' | 'en' | 'sw'
  notif: Record<string, boolean>
  payout?: string
  cardLast4?: string // jamais le numéro complet
  twoFactor?: boolean
  privacy: { showCity: boolean; searchable: boolean }
}

type State = {
  me: Me | null
  wishlists: Wishlist[]
  bookings: Booking[]
  threads: Thread[]
  myListings: Listing[]
  myReviews: Review[]
  hostBookings: Booking[]
  blocked: Record<string, string[]>
  prices: Record<string, Record<string, number>>
  settings: Settings
}

export const STORAGE_KEY = 'atlasbnb_v1'
const initial: State = {
  me: null,
  wishlists: [],
  bookings: [],
  threads: [],
  myListings: [],
  myReviews: [],
  hostBookings: [],
  blocked: {},
  prices: {},
  settings: {
    currency: 'USD',
    lang: 'fr',
    notif: { messages: true, reminders: true, promos: false, news: false },
    privacy: { showCity: true, searchable: false },
  },
}

type Stored = Partial<Omit<State, 'settings'>> & {
  settings?: Partial<Settings> & { card?: string }
}
function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const p = JSON.parse(raw) as Stored
    // Anciennes versions : numéro de carte complet dans settings.card → on ne garde que les 4 derniers chiffres.
    const { card, ...st } = p.settings ?? {}
    return {
      ...initial,
      ...p,
      settings: {
        ...initial.settings,
        ...st,
        notif: { ...initial.settings.notif, ...st.notif },
        privacy: { ...initial.settings.privacy, ...st.privacy },
        cardLast4: st.cardLast4 ?? (card ? card.replace(/\D/g, '').slice(-4) : undefined),
      },
    }
  } catch {
    return initial
  }
}

type ThreadMeta = { listingId: string; withId: string; withName: string }
type Ctx = State & {
  set: (fn: (s: State) => Partial<State>) => void
  authOpen: boolean
  /** Ouvrir ou fermer la connexion. Fermer abandonne l'action en attente. */
  setAuthOpen: (b: boolean) => void
  /** Exécute `fn` tout de suite si l'utilisateur est connecté, sinon après sa connexion (si elle a lieu). */
  requireAuth: (fn: () => void) => void
  login: (me: Me) => void
  money: (usd: number) => string
  allListings: Listing[]
  listing: (id: string) => Listing | undefined
  reviewsFor: (id: string) => Review[]
  /** Note moyenne des avis (0 = pas encore d'avis). */
  ratingOf: (id: string) => number
  /** Nuits indisponibles : réservées (démo), bloquées par l'hôte ou prises par une réservation non annulée. */
  unavailable: (id: string) => ReadonlySet<string>
  isSaved: (id: string) => boolean
  /** Ajoute des messages à la conversation de ce logement avec cet interlocuteur (créée au besoin). */
  postMessages: (meta: ThreadMeta, messages: Msg[], unread?: boolean) => void
  toast: string
  notify: (t: string) => void
  saveTarget: string | null
  setSaveTarget: (id: string | null) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
// eslint-disable-next-line react/only-export-components -- le hook accompagne son fournisseur
export const useStore = () => useContext(C)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load)
  const [authOpen, setAuthOpenState] = useState(false)
  const pending = useRef<null | (() => void)>(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef<number | undefined>(undefined)
  const storageWarned = useRef(false)
  const [saveTarget, setSaveTarget] = useState<string | null>(null)
  // Fonctions stables (même identité d'un rendu à l'autre) : utilisables dans les dépendances des effets
  const set = useCallback(
    (fn: (s: State) => Partial<State>) => setS(prev => ({ ...prev, ...fn(prev) })),
    [],
  )
  const setAuthOpen = useCallback((b: boolean) => {
    if (!b) pending.current = null
    setAuthOpenState(b)
  }, [])
  const showToast = (t: string, ms = 2600) => {
    setToast(t)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), ms)
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
      storageWarned.current = false
    } catch {
      // Stockage plein (photos importées) ou indisponible : on prévient une fois plutôt que de perdre les données en silence.
      if (!storageWarned.current) {
        storageWarned.current = true
        window.setTimeout(
          () =>
            showToast(
              'Stockage du navigateur plein : vos dernières modifications ne seront pas conservées.',
              6000,
            ),
          0,
        )
      }
    }
  }, [s])

  const value = useMemo<Ctx>(() => {
    const allListings = [...s.myListings, ...LISTINGS]
    const listing = (id: string) => allListings.find(l => l.id === id)
    const reviewsFor = (id: string) => [
      ...s.myReviews.filter(r => r.listingId === id),
      ...REVIEWS.filter(r => r.listingId === id),
    ]
    const taken = new Map<string, Set<string>>()
    const take = (id: string, days: string[]) => {
      let t = taken.get(id)
      if (!t) taken.set(id, (t = new Set(listing(id)?.booked)))
      days.forEach(d => t.add(d))
    }
    for (const [id, days] of Object.entries(s.blocked)) take(id, days)
    for (const b of [...s.bookings, ...s.hostBookings])
      if (b.status !== 'cancelled') take(b.listingId, dateRange(b.start, b.end))
    return {
      ...s,
      set,
      authOpen,
      setAuthOpen,
      requireAuth: fn => {
        if (s.me) fn()
        else {
          pending.current = fn
          setAuthOpenState(true)
        }
      },
      login: me => {
        const p = pending.current
        pending.current = null
        setS(prev => ({ ...prev, me }))
        setAuthOpenState(false)
        p?.()
      },
      money: usd => formatMoney(usd, s.settings.currency),
      allListings,
      listing,
      reviewsFor,
      ratingOf: id => average(reviewsFor(id).map(r => r.rating)),
      unavailable: id => taken.get(id) ?? new Set(listing(id)?.booked),
      isSaved: id => s.wishlists.some(w => w.ids.includes(id)),
      postMessages: (meta, messages, unread = true) =>
        setS(prev => {
          const ex = prev.threads.find(
            t => t.listingId === meta.listingId && t.withId === meta.withId,
          )
          const thread: Thread = ex
            ? { ...ex, messages: [...ex.messages, ...messages], unread: ex.unread || unread }
            : { id: 't' + Date.now(), ...meta, messages, unread }
          return { ...prev, threads: [thread, ...prev.threads.filter(t => t !== ex)] }
        }),
      toast,
      notify: t => showToast(t),
      saveTarget,
      setSaveTarget,
    }
  }, [s, authOpen, toast, saveTarget, set, setAuthOpen])
  return <C.Provider value={value}>{children}</C.Provider>
}
