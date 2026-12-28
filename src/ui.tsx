import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Heart, Menu, Globe, ChevronLeft, ChevronRight, X, Minus, Plus, Star, Map as MapIcon, List } from 'lucide-react'
import { useStore, hostOf, ratingLabel } from './store'
import { iso, type Listing } from './data'
import { Photo, Avatar, Logo } from './Photo'

/* ---------- Modale ---------- */
export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open, onClose])
  if (!open) return null
  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true">
        <div className="modal-head"><button className="icon-btn" onClick={onClose} aria-label="Fermer"><X size={18} /></button><strong>{title}</strong><span style={{ width: 36 }} /></div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

/* ---------- Calendrier ---------- */
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
export function Calendar({ start, end, onChange, disabled = [], months = 2, prices, single }: { start?: string; end?: string; onChange: (s?: string, e?: string) => void; disabled?: string[]; months?: number; prices?: (d: string) => string | undefined; single?: boolean }) {
  const today = iso(new Date())
  const [offset, setOffset] = useState(0)
  const [hover, setHover] = useState<string>()
  const dis = new Set(disabled)
  const click = (d: string) => {
    if (single) return onChange(d, undefined)
    if (!start || end || d <= start) return onChange(d, undefined)
    // pas de date bloquée dans l'intervalle
    const c = new Date(start); while (iso(c) < d) { if (dis.has(iso(c))) return onChange(d, undefined); c.setDate(c.getDate() + 1) }
    onChange(start, d)
  }
  const base = new Date(); base.setDate(1)
  return (
    <div className="cal">
      <div className="cal-nav">
        <button className="icon-btn" disabled={offset === 0} onClick={() => setOffset(o => o - 1)} aria-label="Mois précédent"><ChevronLeft size={18} /></button>
        <button className="icon-btn" onClick={() => setOffset(o => o + 1)} aria-label="Mois suivant"><ChevronRight size={18} /></button>
      </div>
      <div className="cal-months">
        {Array.from({ length: months }, (_, m) => {
          const d0 = new Date(base.getFullYear(), base.getMonth() + offset + m, 1)
          const pad = (d0.getDay() + 6) % 7
          const days = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate()
          return (
            <div key={m} className="cal-month">
              <div className="cal-title">{MONTHS[d0.getMonth()]} {d0.getFullYear()}</div>
              <div className="cal-grid">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => <span key={i} className="cal-dow">{x}</span>)}
                {Array.from({ length: pad }, (_, i) => <span key={'p' + i} />)}
                {Array.from({ length: days }, (_, i) => {
                  const d = iso(new Date(d0.getFullYear(), d0.getMonth(), i + 1))
                  const past = d < today, blocked = dis.has(d)
                  const inRange = start && ((end && d > start && d < end) || (!end && hover && d > start && d < hover))
                  const sel = d === start || d === end
                  return (
                    <button key={d} className={'cal-day' + (sel ? ' sel' : '') + (inRange ? ' range' : '') + (blocked ? ' blocked' : '')} disabled={past || (blocked && !single)}
                      onClick={() => click(d)} onMouseEnter={() => setHover(d)}>
                      <span>{i + 1}</span>{prices && !past && <small>{prices(d)}</small>}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Compteur ---------- */
export function Counter({ label, sub, value, onChange, min = 0, max = 16 }: { label: string; sub?: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="counter">
      <div><div className="strong">{label}</div>{sub && <div className="muted small">{sub}</div>}</div>
      <div className="counter-ctl">
        <button className="round" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={'Moins ' + label}><Minus size={14} /></button>
        <span>{value}</span>
        <button className="round" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={'Plus ' + label}><Plus size={14} /></button>
      </div>
    </div>
  )
}

/* ---------- Barre de recherche ---------- */
const DESTS = ['Lubumbashi', 'Kolwezi', 'Golf', 'Bel-Air', 'Lac Kipopo', 'Manika', 'Route de Likasi']
export function SearchBar({ compact }: { compact?: boolean }) {
  const nav = useNavigate()
  const [p] = useSearchParams()
  const [open, setOpen] = useState<null | 'where' | 'dates' | 'who'>(null)
  const [where, setWhere] = useState(p.get('q') ?? '')
  const [start, setStart] = useState(p.get('in') ?? undefined as string | undefined)
  const [end, setEnd] = useState(p.get('out') ?? undefined as string | undefined)
  const [g, setG] = useState({ adults: +(p.get('adults') ?? 0), children: +(p.get('children') ?? 0), infants: 0, pets: 0 })
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const go = () => {
    const q = new URLSearchParams(); if (where) q.set('q', where); if (start) q.set('in', start); if (end) q.set('out', end)
    if (g.adults) q.set('adults', String(g.adults)); if (g.children) q.set('children', String(g.children))
    setOpen(null); nav('/s?' + q.toString())
  }
  const total = g.adults + g.children
  const fd = (d?: string) => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''
  if (compact) return (
    <button className="search-pill" onClick={() => nav('/s')}>
      <span className="strong">{where || 'Lubumbashi, Kolwezi'}</span><i /><span className="strong">{start ? `${fd(start)} – ${fd(end)}` : 'Dates'}</span><i /><span className="muted">{total ? `${total} voyageurs` : 'Voyageurs'}</span>
      <span className="search-go sm"><Search size={14} /></span>
    </button>
  )
  return (
    <div className={'searchbar' + (open ? ' active' : '')} ref={ref}>
      <div className={'sb-field' + (open === 'where' ? ' on' : '')} onClick={() => setOpen('where')}>
        <label htmlFor="sb-where">Destination</label>
        <input id="sb-where" value={where} onChange={e => setWhere(e.target.value)} placeholder="Ville, quartier, hôtel…" autoComplete="off" />
        {open === 'where' && <div className="pop pop-left">
          <div className="muted small" style={{ marginBottom: 8 }}>Villes et quartiers</div>
          {DESTS.filter(d => d.toLowerCase().includes(where.toLowerCase())).map(d => <button key={d} className="dest" onClick={e => { e.stopPropagation(); setWhere(d); setOpen('dates') }}><MapIcon size={18} />{d}</button>)}
        </div>}
      </div>
      <div className={'sb-field' + (open === 'dates' ? ' on' : '')} onClick={() => setOpen('dates')}>
        <label>Arrivée – Départ</label><div className={start ? '' : 'muted'}>{start ? `${fd(start)} – ${end ? fd(end) : '…'}` : 'Quand ?'}</div>
        {open === 'dates' && <div className="pop pop-center" onClick={e => e.stopPropagation()}>
          <Calendar start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b); if (b) setOpen('who') }} />
          <div className="row end"><button className="link" onClick={() => { setStart(undefined); setEnd(undefined) }}>Effacer les dates</button></div>
        </div>}
      </div>
      <div className={'sb-field last' + (open === 'who' ? ' on' : '')} onClick={() => setOpen('who')}>
        <div className="grow"><label>Voyageurs</label><div className={total ? '' : 'muted'}>{total ? `${total} voyageur${total > 1 ? 's' : ''}${g.infants ? `, ${g.infants} bébé` : ''}` : 'Ajouter'}</div></div>
        {open === 'who' && <div className="pop pop-right" onClick={e => e.stopPropagation()}>
          <Counter label="Adultes" sub="13 ans et plus" value={g.adults} onChange={v => setG({ ...g, adults: v })} />
          <Counter label="Enfants" sub="De 2 à 12 ans" value={g.children} onChange={v => setG({ ...g, children: v, adults: Math.max(g.adults, v ? 1 : 0) })} />
          <Counter label="Bébés" sub="Moins de 2 ans" value={g.infants} max={5} onChange={v => setG({ ...g, infants: v })} />
          <Counter label="Animaux" value={g.pets} max={5} onChange={v => setG({ ...g, pets: v })} />
        </div>}
        <button className="search-go" onClick={e => { e.stopPropagation(); go() }} aria-label="Rechercher"><Search size={18} />{open && <span>Rechercher</span>}</button>
      </div>
    </div>
  )
}

/* ---------- En-tête ---------- */
export function Header() {
  const { me, setAuthOpen, set, threads, notify, myListings } = useStore()
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  useEffect(() => { setMenu(false) }, [loc.pathname])
  const home = loc.pathname === '/'
  const unread = threads.some(t => t.unread)
  const hosting = loc.pathname.startsWith('/hosting')
  return (
    <header className={'header' + (home ? ' tall' : '')}>
      <div className="wrap header-row">
        <Link to="/" className="brand"><Logo /><span>Atlas<b>BNB</b></span></Link>
        {!home && !hosting && <div className="hdr-mid"><SearchBar compact /></div>}
        {hosting && <nav className="host-tabs">
          {[['/hosting', 'Aujourd\'hui'], ['/hosting/calendar', 'Calendrier'], ['/hosting/listings', 'Annonces'], ['/inbox', 'Messages']].map(([to, l]) => <Link key={to} to={to} className={loc.pathname === to ? 'on' : ''}>{l}</Link>)}
        </nav>}
        <div className="hdr-right" ref={ref}>
          <Link to={hosting ? '/' : me && myListings.length ? '/hosting' : '/host'} className="ghost-btn hide-sm">{hosting ? 'Mode voyageur' : 'Devenir hôte'}</Link>
          <button className="icon-btn hide-sm" aria-label="Langue et devise" onClick={() => nav('/account/preferences')}><Globe size={18} /></button>
          <button className="user-btn" onClick={() => setMenu(m => !m)} aria-label="Menu du compte">
            <Menu size={16} />{me ? <Avatar name={me.name} seed={4} size={30} /> : <span className="avatar anon" />}
            {unread && <span className="dot" />}
          </button>
          {menu && <div className="menu">
            {me ? <>
              <Link to="/inbox" className="strong">Messages{unread && <span className="dot inline" />}</Link>
              <Link to="/trips" className="strong">Voyages</Link>
              <Link to="/wishlists" className="strong">Favoris</Link>
              <hr />
              <Link to="/hosting">Espace hôte</Link>
              <Link to="/host/new">Créer une annonce</Link>
              <Link to="/account">Compte</Link>
              <Link to={'/users/me'}>Profil</Link>
              <hr />
              <Link to="/help">Centre d'aide</Link>
              <button onClick={() => { set(() => ({ me: null })); notify('Vous êtes déconnecté'); nav('/') }}>Déconnexion</button>
            </> : <>
              <button className="strong" onClick={() => { setMenu(false); setAuthOpen(true) }}>Inscription</button>
              <button onClick={() => { setMenu(false); setAuthOpen(true) }}>Connexion</button>
              <hr />
              <Link to="/host">Devenir hôte</Link>
              <Link to="/help">Centre d'aide</Link>
            </>}
          </div>}
        </div>
      </div>
      {home && <div className="wrap hdr-search"><SearchBar /></div>}
    </header>
  )
}

/* ---------- Carte d'annonce ---------- */
export function Heart_({ id, onDark = true }: { id: string; onDark?: boolean }) {
  const { isSaved, requireAuth, setSaveTarget, set, notify } = useStore()
  const saved = isSaved(id)
  return (
    <button className={'heart' + (saved ? ' on' : '') + (onDark ? '' : ' plain')} aria-label={saved ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={e => {
      e.preventDefault(); e.stopPropagation()
      requireAuth(() => {
        if (saved) { set(s => ({ wishlists: s.wishlists.map(w => ({ ...w, ids: w.ids.filter(x => x !== id) })) })); notify('Retiré des favoris') }
        else setSaveTarget(id)
      })
    }}><Heart size={onDark ? 22 : 16} /></button>
  )
}

export function ListingCard({ l, dates, onHover }: { l: Listing; dates?: string; onHover?: (id: string | null) => void }) {
  const { money } = useStore()
  const [i, setI] = useState(0)
  const host = hostOf(l.hostId)
  return (
    <Link to={`/rooms/${l.id}`} className="card" onMouseEnter={() => onHover?.(l.id)} onMouseLeave={() => onHover?.(null)}>
      <div className="card-img">
        <Photo seed={l.seed} v={i} />
        {l.guestFav && <span className="badge">Coup de cœur voyageurs</span>}
        <Heart_ id={l.id} />
        <button className="car-btn left" aria-label="Photo précédente" style={{ visibility: i ? 'visible' : 'hidden' }} onClick={e => { e.preventDefault(); setI(i - 1) }}><ChevronLeft size={14} /></button>
        <button className="car-btn right" aria-label="Photo suivante" style={{ visibility: i < 4 ? 'visible' : 'hidden' }} onClick={e => { e.preventDefault(); setI(i + 1) }}><ChevronRight size={14} /></button>
        <div className="dots">{[0, 1, 2, 3, 4].map(k => <i key={k} className={k === i ? 'on' : ''} />)}</div>
      </div>
      <div className="card-top"><span className="strong">{l.hotel ? l.title : `${l.area}, ${l.city}`}</span><span className="rating"><Star size={13} fill="currentColor" />{ratingLabel(l.rating)}</span></div>
      <div className="muted">{l.hotel ? `Hôtel${l.hotel.stars ? ` ${l.hotel.stars} étoiles` : ''} · ${l.area}` : `${l.type} · Hôte : ${host?.name ?? 'Vous'}`}</div>
      <div className="muted">{dates ?? (l.hotel ? 'Prix indicatif' : undefined) ?? `${l.bedrooms} chambre${l.bedrooms > 1 ? 's' : ''} · ${l.beds} lit${l.beds > 1 ? 's' : ''}`}</div>
      <div>{l.hotel && 'À partir de '}<span className="strong">{money(l.price)}</span> par nuit</div>
    </Link>
  )
}

/* ---------- Carte géographique (SVG maison, sans tuiles externes) ---------- */
export function MapView({ items: all, active, onSelect }: { items: Listing[]; active?: string | null; onSelect?: (id: string) => void }) {
  const { money } = useStore()
  const [sel, setSel] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const cities = Array.from(new Set(all.map(l => l.city)))
  const [focus, setFocus] = useState<string>('')
  const fc = cities.includes(focus) ? focus : cities[0]
  const items = cities.length > 1 ? all.filter(l => l.city === fc) : all
  if (!items.length) return <div className="map empty">Aucun logement à afficher</div>
  const lats = items.map(l => l.lat), lngs = items.map(l => l.lng)
  const [minA, maxA, minO, maxO] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)]
  const spanA = Math.max(maxA - minA, 0.02), spanO = Math.max(maxO - minO, 0.02)
  const pos = (l: Listing) => ({ x: 50 + ((l.lng - (minO + maxO) / 2) / spanO) * 76 * zoom, y: 50 - ((l.lat - (minA + maxA) / 2) / spanA) * 76 * zoom })
  const s = items.find(l => l.id === sel)
  return (
    <div className="map" onClick={() => setSel(null)}>
      <svg className="map-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="100" fill="var(--map-land)" />
        <path d="M-5 70 C20 60 35 80 55 68 S85 50 105 58 V105 H-5Z" fill="var(--map-water)" opacity=".7" />
        <circle cx="25" cy="25" r="10" fill="var(--map-park)" /><circle cx="78" cy="30" r="7" fill="var(--map-park)" />
        {[15, 35, 52, 80].map(y => <line key={'h' + y} x1="0" x2="100" y1={y} y2={y + 4} stroke="var(--map-road)" strokeWidth=".8" />)}
        {[12, 40, 63, 88].map(x => <line key={'v' + x} y1="0" y2="100" x1={x} x2={x - 3} stroke="var(--map-road)" strokeWidth=".8" />)}
      </svg>
      {items.map(l => { const p = pos(l); if (p.x < -5 || p.x > 105 || p.y < -5 || p.y > 105) return null; return (
        <button key={l.id} className={'pin' + (active === l.id || sel === l.id ? ' on' : '')} style={{ left: p.x + '%', top: p.y + '%' }} onClick={e => { e.stopPropagation(); setSel(l.id); onSelect?.(l.id) }}>{money(l.price)}</button>
      ) })}
      {s && <Link to={`/rooms/${s.id}`} className="map-card" onClick={e => e.stopPropagation()}>
        <div className="map-card-img"><Photo seed={s.seed} /></div>
        <div style={{ padding: 12 }}><div className="row between"><span className="strong">{s.area}, {s.city}</span><span className="rating"><Star size={12} fill="currentColor" />{ratingLabel(s.rating)}</span></div><div className="muted small">{s.title}</div><div><b>{money(s.price)}</b> par nuit</div></div>
      </Link>}
      <div className="map-zoom"><button onClick={e => { e.stopPropagation(); setZoom(z => Math.min(z * 1.4, 4)) }} aria-label="Zoomer"><Plus size={16} /></button><button onClick={e => { e.stopPropagation(); setZoom(z => Math.max(z / 1.4, 0.6)) }} aria-label="Dézoomer"><Minus size={16} /></button></div>
      {cities.length > 1 && <div className="map-cities">{cities.map(c => <button key={c} className={c === fc ? 'on' : ''} onClick={e => { e.stopPropagation(); setFocus(c); setSel(null) }}>{c}</button>)}</div>}
      <div className="map-note">Carte simplifiée (aperçu)</div>
    </div>
  )
}
export { MapIcon, List }

/* ---------- Pied de page ---------- */
export function Footer() {
  const cols = [
    ['Assistance', [['Centre d\'aide', '/help'], ['Sécurité', '/help/securite'], ['Options d\'annulation', '/help/annuler'], ['Signaler un problème', '/help']]],
    ['Accueil de voyageurs', [['Devenir hôte', '/host'], ['Ressources pour les hôtes', '/help/publier'], ['Gérer le calendrier', '/help/calendrier'], ['Versements', '/help/versements']]],
    ['AtlasBNB', [['À propos', '/about'], ['Carrières', '/about'], ['Investisseurs', '/about'], ['Presse', '/about']]],
  ] as const
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-cols">{cols.map(([h, ls]) => <div key={h}><h4>{h}</h4>{ls.map(([t, to]) => <Link key={t} to={to}>{t}</Link>)}</div>)}</div>
        <div className="foot-bottom"><span>© 2026 AtlasBNB · <Link to="/about">Confidentialité</Link> · <Link to="/about">Conditions</Link></span><Link to="/account/preferences" className="row gap"><Globe size={16} /> Français (FR) · Devise</Link></div>
      </div>
    </footer>
  )
}

export function Stars({ value, onChange, size = 22 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return <span className="stars">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} étoiles`}><Star size={size} fill={n <= value ? 'currentColor' : 'none'} /></button>)}</span>
}
