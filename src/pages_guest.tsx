import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Hotel,
  Flag,
  Briefcase,
  Leaf,
  Flame,
  Building2,
  Waves,
  Castle,
  Sailboat,
  Gem,
  BedDouble,
  CalendarRange,
  SlidersHorizontal,
  Star,
  Share,
  Heart,
  Award,
  DoorOpen,
  CalendarX,
  MapPin,
  ChevronLeft,
  Grid3x3,
  Map as MapIcon,
  List,
  Zap,
  ShieldCheck,
  Wifi,
  Check,
  Key,
  MessageSquare,
  Pencil,
} from 'lucide-react'
import { CATEGORIES, AMENITIES, QUARTIERS, type Listing } from './data'
import { useStore, type Booking } from './store'
import {
  MAX_NIGHTS,
  dateRange,
  fmtDate,
  guestsParam,
  hostOf,
  int,
  isDay,
  monthLabel,
  nightsBetween,
  norm,
  priceBreakdown,
  ratingLabel,
  refundFor,
  stayError,
  thisYear,
  todayISO,
} from './lib'
import { Photo, ListingPhoto, Avatar } from './Photo'
import { ListingCard, MapView, Modal, Calendar, Counter, Heart_, Stars } from './ui'

const CAT_ICONS: Record<string, typeof Flame> = {
  hotels: Hotel,
  tendance: Flame,
  centre: Building2,
  piscine: Waves,
  villas: Castle,
  golf: Flag,
  lac: Sailboat,
  affaires: Briefcase,
  design: Gem,
  nature: Leaf,
  chambres: BedDouble,
  long: CalendarRange,
}
const CANCEL_TEXT: Record<Listing['cancellation'], string> = {
  flexible: "Annulation gratuite jusqu'à 24 h avant l'arrivée.",
  moderate: "Annulation gratuite jusqu'à 5 jours avant l'arrivée, puis remboursement de 50 %.",
  strict: "Remboursement de 50 % jusqu'à 7 jours avant l'arrivée.",
}

export function CategoryBar({
  value,
  onChange,
  onFilters,
  count,
}: {
  value: string
  onChange: (c: string) => void
  onFilters?: () => void
  count?: number
}) {
  return (
    <div className="catbar wrap">
      <div className="cats">
        {CATEGORIES.map(c => {
          const I = CAT_ICONS[c.id]
          return (
            <button
              key={c.id}
              className={'cat' + (value === c.id ? ' on' : '')}
              aria-pressed={value === c.id}
              onClick={() => onChange(value === c.id ? '' : c.id)}
            >
              <I size={24} strokeWidth={1.6} />
              <span>{c.label}</span>
            </button>
          )
        })}
      </div>
      {onFilters && (
        <button className="outline-btn" onClick={onFilters}>
          <SlidersHorizontal size={16} /> Filtres
          {count ? <span className="count">{count}</span> : null}
        </button>
      )}
    </div>
  )
}

/* ---------- Accueil ---------- */
export function Home() {
  const { allListings } = useStore()
  const [cat, setCat] = useState('')
  const nav = useNavigate()
  const items = cat ? allListings.filter(l => l.category === cat) : allListings
  const hotels = allListings.filter(l => l.hotel)
  return (
    <main>
      <CategoryBar value={cat} onChange={setCat} onFilters={() => nav('/s?filters=1')} />
      <section className="wrap">
        {!cat && (
          <div className="promo">
            <div className="promo-img">
              <Photo seed={3} v={4} />
            </div>
            <div className="promo-text">
              <h1>Des séjours qui ressemblent à chez vous, à Lubumbashi et Kolwezi</h1>
              <p>
                Grands hôtels, maisons, villas et chambres, du Golf au lac Kipopo jusqu'à Kolwezi.
              </p>
              <div className="row gap wrap-row">
                <Link to="/s?q=Lubumbashi" className="btn">
                  Explorer Lubumbashi
                </Link>
                <Link to="/s?q=Kolwezi" className="btn dark">
                  Explorer Kolwezi
                </Link>
              </div>
            </div>
          </div>
        )}
        {!cat && (
          <>
            <h2 className="section-title">Grands hôtels de Lubumbashi et Kolwezi</h2>
            <p className="muted small">
              Informations publiques, prix indicatifs à confirmer. Illustrations en attendant les
              photos officielles.
            </p>
            <div className="hscroll">
              {hotels.map(l => (
                <div key={l.id} className="hs-item">
                  <ListingCard l={l} />
                </div>
              ))}
            </div>
            <h2 className="section-title">Tous les logements</h2>
          </>
        )}
        <div className="grid">
          {items.map(l => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
        {!items.length && <Empty title="Aucun logement dans cette catégorie" />}
      </section>
      <section className="wrap inspire">
        <h2 className="section-title">Explorer par quartier</h2>
        <div className="tags">
          {QUARTIERS.map(([c, , , v]) => (
            <Link key={v + c} to={`/s?q=${encodeURIComponent(c)}`}>
              <b>{c}</b>
              <span className="muted small">
                {v} · {allListings.filter(l => l.area === c && l.city === v).length} logements
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  )
}

/* ---------- Recherche ---------- */
type F = {
  min: number
  max: number
  types: string[]
  bedrooms: number
  beds: number
  baths: number
  amen: string[]
  instant: boolean
  superhost: boolean
  fav: boolean
}
const F0: F = {
  min: 0,
  max: 400,
  types: [],
  bedrooms: 0,
  beds: 0,
  baths: 0,
  amen: [],
  instant: false,
  superhost: false,
  fav: false,
}

export function SearchPage() {
  const { allListings, money, prices, unavailable, ratingOf } = useStore()
  const [p, setP] = useSearchParams()
  const [cat, setCat] = useState('')
  const [f, setF] = useState<F>(F0)
  const [draft, setDraft] = useState<F>(F0)
  const [open, setOpen] = useState(p.get('filters') === '1')
  const [hover, setHover] = useState<string | null>(null)
  const [mobileMap, setMobileMap] = useState(false)
  const [sort, setSort] = useState('pertinence')
  const q = norm((p.get('q') ?? '').trim())
  const guests = guestsParam(p)
  const pets = int(p.get('pets')) > 0
  // Dates ignorées si elles sont invalides (URL modifiée à la main)
  const din = p.get('in'),
    dout = p.get('out')
  const stay =
    isDay(din) && isDay(dout) && dout > din && nightsBetween(din, dout) <= MAX_NIGHTS
      ? { in: din, out: dout }
      : null
  const nights = stay ? dateRange(stay.in, stay.out) : []
  // Les dates et voyageurs suivent l'utilisateur jusqu'à la fiche logement
  const keep = new URLSearchParams()
  if (stay) {
    keep.set('in', stay.in)
    keep.set('out', stay.out)
  }
  if (guests) keep.set('guests', String(guests))
  const qs = keep.toString() ? '?' + keep.toString() : ''
  const match = (l: Listing, ff: F) => {
    if (q && !norm(`${l.city} ${l.area} ${l.country} ${l.title}`).includes(q)) return false
    if ((cat && l.category !== cat) || l.guests < guests || (pets && !l.amenities.includes('pets')))
      return false
    if (l.price < ff.min || (ff.max < 400 && l.price > ff.max)) return false
    if (ff.types.length && !ff.types.includes(l.type === 'Chambre privée' ? 'room' : 'entire'))
      return false
    if (
      l.bedrooms < ff.bedrooms ||
      l.beds < ff.beds ||
      l.baths < ff.baths ||
      !ff.amen.every(a => l.amenities.includes(a))
    )
      return false
    if (
      (ff.instant && !l.instant) ||
      (ff.superhost && !hostOf(l.hostId)?.superhost) ||
      (ff.fav && !l.guestFav)
    )
      return false
    if (nights.length) {
      if (nights.length < l.minNights) return false
      const t = unavailable(l.id)
      if (nights.some(d => t.has(d))) return false
    }
    return true
  }
  const items = allListings.filter(l => match(l, f))
  if (sort === 'prix-asc') items.sort((a, b) => a.price - b.price)
  if (sort === 'prix-desc') items.sort((a, b) => b.price - a.price)
  if (sort === 'note') items.sort((a, b) => ratingOf(b.id) - ratingOf(a.id))
  const draftCount = allListings.filter(l => match(l, draft)).length
  const nf = Object.entries(f).filter(
    ([k, v]) => JSON.stringify(v) !== JSON.stringify(F0[k as keyof F]),
  ).length
  const listPrices = allListings.map(l => l.price)
  const hist = Array.from(
    { length: 24 },
    (_, i) => listPrices.filter(x => x >= i * 17 && x < (i + 1) * 17).length,
  )
  const n = nights.length
  return (
    <main>
      <CategoryBar
        value={cat}
        onChange={setCat}
        onFilters={() => {
          setDraft(f)
          setOpen(true)
        }}
        count={nf}
      />
      <div className={'search-layout' + (mobileMap ? ' show-map' : '')}>
        <section className="results">
          <div className="row between wrap-row" style={{ marginBottom: 16 }}>
            <div className="strong">
              {items.length > 0
                ? `${items.length} logement${items.length > 1 ? 's' : ''}`
                : 'Aucun résultat'}
              {q && ` · ${p.get('q')}`}
              {n ? ` · ${n} nuit${n > 1 ? 's' : ''}` : ''}
            </div>
            <label className="row gap small">
              Trier
              <select value={sort} onChange={e => setSort(e.target.value)} className="select">
                <option value="pertinence">Pertinence</option>
                <option value="prix-asc">Prix croissant</option>
                <option value="prix-desc">Prix décroissant</option>
                <option value="note">Meilleures notes</option>
              </select>
            </label>
          </div>
          <div className="grid g3">
            {items.map(l => (
              <ListingCard
                key={l.id}
                l={l}
                qs={qs}
                onHover={setHover}
                dates={
                  stay && !l.hotel
                    ? `${money(priceBreakdown(l, stay.in, stay.out, prices[l.id]).total)} au total`
                    : undefined
                }
              />
            ))}
          </div>
          {!items.length && (
            <Empty title="Aucun logement ne correspond">
              <p className="muted">
                Essayez de modifier les dates, d'élargir la zone ou de retirer des filtres.
              </p>
              <button
                className="outline-btn"
                onClick={() => {
                  setF(F0)
                  setCat('')
                  setP({})
                }}
              >
                Tout réinitialiser
              </button>
            </Empty>
          )}
        </section>
        <aside className="map-col">
          <MapView items={items} active={hover} qs={qs} />
        </aside>
      </div>
      <button className="float-toggle" onClick={() => setMobileMap(m => !m)}>
        {mobileMap ? (
          <>
            <List size={16} /> Liste
          </>
        ) : (
          <>
            <MapIcon size={16} /> Carte
          </>
        )}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Filtres"
        wide
        footer={
          <>
            <button className="link" onClick={() => setDraft(F0)}>
              Tout effacer
            </button>
            <button
              className="btn"
              onClick={() => {
                setF(draft)
                setOpen(false)
                const np = new URLSearchParams(p)
                np.delete('filters')
                setP(np, { replace: true })
              }}
            >
              Afficher {draftCount} logement{draftCount > 1 ? 's' : ''}
            </button>
          </>
        }
      >
        <h3>Type de logement</h3>
        <div className="seg">
          {[
            ['', 'Tous types'],
            ['room', 'Chambre'],
            ['entire', 'Logement entier'],
          ].map(([k, l]) => (
            <button
              key={k}
              className={
                (k ? draft.types.includes(k) && draft.types.length === 1 : !draft.types.length)
                  ? 'on'
                  : ''
              }
              onClick={() => setDraft({ ...draft, types: k ? [k] : [] })}
            >
              {l}
            </button>
          ))}
        </div>
        <hr />
        <h3>Fourchette de prix</h3>
        <p className="muted small">Prix par nuit, frais et taxes non compris</p>
        <div className="hist" aria-hidden="true">
          {hist.map((h, i) => (
            <i
              key={i}
              style={{
                height: 6 + h * 12,
                opacity: i * 17 >= draft.min && (draft.max >= 400 || i * 17 <= draft.max) ? 1 : 0.3,
              }}
            />
          ))}
        </div>
        <div className="row gap">
          <label className="field grow">
            Minimum
            <input
              type="range"
              min={0}
              max={400}
              step={5}
              value={draft.min}
              onChange={e => setDraft({ ...draft, min: Math.min(+e.target.value, draft.max - 5) })}
            />
            <b>{money(draft.min)}</b>
          </label>
          <label className="field grow">
            Maximum
            <input
              type="range"
              min={0}
              max={400}
              step={5}
              value={draft.max}
              onChange={e => setDraft({ ...draft, max: Math.max(+e.target.value, draft.min + 5) })}
            />
            <b>
              {money(draft.max)}
              {draft.max >= 400 ? '+' : ''}
            </b>
          </label>
        </div>
        <hr />
        <h3>Chambres et lits</h3>
        {(
          [
            ['bedrooms', 'Chambres'],
            ['beds', 'Lits'],
            ['baths', 'Salles de bain'],
          ] as const
        ).map(([k, l]) => (
          <div key={k} className="row between" style={{ margin: '10px 0' }}>
            <span>{l}</span>
            <div className="chips">
              {[0, 1, 2, 3, 4, 5].map(v => (
                <button
                  key={v}
                  className={'chip' + (draft[k] === v ? ' on' : '')}
                  aria-pressed={draft[k] === v}
                  onClick={() => setDraft({ ...draft, [k]: v })}
                >
                  {v ? v + '+' : 'Tous'}
                </button>
              ))}
            </div>
          </div>
        ))}
        <hr />
        <h3>Équipements</h3>
        <div className="chips">
          {Object.entries(AMENITIES)
            .slice(0, 14)
            .map(([k, l]) => (
              <button
                key={k}
                className={'chip' + (draft.amen.includes(k) ? ' on' : '')}
                aria-pressed={draft.amen.includes(k)}
                onClick={() =>
                  setDraft({
                    ...draft,
                    amen: draft.amen.includes(k)
                      ? draft.amen.filter(x => x !== k)
                      : [...draft.amen, k],
                  })
                }
              >
                {l}
              </button>
            ))}
        </div>
        <hr />
        <h3>Options de réservation</h3>
        {(
          [
            [
              'instant',
              'Réservation instantanée',
              "Réservez sans attendre l'approbation de l'hôte",
            ],
            ['superhost', 'Super-hôtes uniquement', 'Des hôtes reconnus pour leur accueil'],
            ['fav', 'Coups de cœur voyageurs', 'Les logements préférés des voyageurs'],
          ] as const
        ).map(([k, l, s]) => (
          <label key={k} className="toggle-row">
            <div>
              <div>{l}</div>
              <div className="muted small">{s}</div>
            </div>
            <input
              type="checkbox"
              className="switch"
              checked={draft[k]}
              onChange={e => setDraft({ ...draft, [k]: e.target.checked })}
            />
          </label>
        ))}
      </Modal>
    </main>
  )
}

/* ---------- Fiche logement ---------- */
export function Room() {
  const { id = '' } = useParams()
  const {
    listing,
    money,
    reviewsFor,
    ratingOf,
    requireAuth,
    me,
    prices,
    notify,
    unavailable,
    postMessages,
  } = useStore()
  const l = listing(id)
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const pin = sp.get('in'),
    pout = sp.get('out')
  const [start, setStart] = useState<string | undefined>(isDay(pin) ? pin : undefined)
  const [end, setEnd] = useState<string | undefined>(isDay(pout) ? pout : undefined)
  const [guests, setGuests] = useState(Math.max(1, guestsParam(sp)))
  const [gallery, setGallery] = useState(false)
  const [allAmen, setAllAmen] = useState(false)
  const [allRev, setAllRev] = useState(false)
  const [contact, setContact] = useState(false)
  const [msg, setMsg] = useState('')
  const [calOpen, setCalOpen] = useState(false)
  if (!l) return <NotFound />
  const mine = l.hostId === 'me'
  const bookable = !l.hotel && !mine // hôtels réels : pas de réservation ni de messagerie sans partenariat
  const demo = !l.hotel && !mine // contenus d'illustration réservés aux logements de démonstration
  const host = hostOf(l.hostId)
  const hostName = host?.name ?? me?.name ?? 'Vous'
  const years = host ? thisYear() - host.joined : 0
  const reviews = reviewsFor(l.id)
  const avg = ratingOf(l.id)
  const taken = unavailable(l.id)
  const g = Math.min(guests, l.guests)
  const err = start && end ? stayError(l, start, end, g, taken) : null
  const pb = start && end && !err ? priceBreakdown(l, start, end, prices[l.id]) : null
  const reserve = () => {
    if (!pb) {
      setCalOpen(true)
      return
    }
    nav(`/book/${l.id}?in=${start}&out=${end}&guests=${g}`)
  }
  const sendMsg = () =>
    requireAuth(() => {
      const m = { from: 'me', text: msg.trim(), t: Date.now() }
      const reply = {
        from: l.hostId,
        text: `Bonjour ! Merci pour votre message. ${pb ? 'Le logement est disponible à ces dates' : "Le calendrier de l'annonce indique mes disponibilités"}, n'hésitez pas si vous avez d'autres questions.`,
        t: Date.now() + 60000,
      }
      postMessages({ listingId: l.id, withId: l.hostId, withName: hostName }, [m, reply])
      setContact(false)
      setMsg('')
      notify('Message envoyé à ' + hostName)
    })
  const amen = l.amenities.map(a => AMENITIES[a]).filter(Boolean)
  const cats = ['Propreté', 'Précision', 'Arrivée', 'Communication', 'Emplacement', 'Qualité-prix']
  const shots = l.photos?.length ? l.photos.map((_, i) => i) : [0, 1, 2, 3, 4, 6, 7, 8]
  const few = !!l.photos?.length && l.photos.length < 5 // moins de 5 photos : une seule grande image plutôt que des répétitions
  const calendar = (
    <Calendar
      start={start}
      end={end}
      onChange={(a, b) => {
        setStart(a)
        setEnd(b)
      }}
      disabled={taken}
      prices={d => money(prices[l.id]?.[d] ?? l.price)}
    />
  )
  return (
    <main className="wrap narrow room">
      <div className="row between wrap-row">
        <h1 className="room-title">{l.title}</h1>
        <div className="row gap">
          <button
            className="link row gap"
            onClick={() => {
              navigator.clipboard?.writeText(location.href).catch(() => {})
              notify('Lien copié')
            }}
          >
            <Share size={16} /> Partager
          </button>
          <span className="row gap">
            <Heart_ id={l.id} onDark={false} /> Enregistrer
          </span>
        </div>
      </div>
      <div className={'gallery' + (few ? ' single' : '')} onClick={() => setGallery(true)}>
        {(few ? [0] : [0, 1, 2, 3, 4]).map(v => (
          <div key={v} className={'g' + v}>
            <ListingPhoto l={l} v={v} />
          </div>
        ))}
        <button className="show-all">
          <Grid3x3 size={16} /> Afficher toutes les photos
        </button>
      </div>
      <div className="room-cols">
        <div className="room-main">
          <h2>
            {l.hotel
              ? `Hôtel${l.hotel.stars ? ` ${l.hotel.stars} étoiles` : ''}${l.hotel.rooms ? ` · ${l.hotel.rooms} chambres` : ''}`
              : l.type}{' '}
            · {l.area}, {l.city}, {l.country}
          </h2>
          {l.hotel && (
            <div className="notice">
              Informations publiques ({l.hotel.source}). Prix « à partir de » estimé, à confirmer
              avec l'hôtel. Les illustrations seront remplacées par les photos officielles avec
              l'accord de l'établissement.
            </div>
          )}
          {!l.hotel && (
            <div>
              {l.guests} voyageurs · {l.bedrooms} chambre{l.bedrooms > 1 ? 's' : ''} · {l.beds} lit
              {l.beds > 1 ? 's' : ''} · {l.baths} salle{l.baths > 1 ? 's' : ''} de bain
            </div>
          )}
          {l.guestFav ? (
            <div className="fav-box">
              <Award size={28} />
              <div>
                <b>Coup de cœur voyageurs</b>
                <div className="muted small">L'un des logements préférés sur AtlasBNB</div>
              </div>
              <div className="fav-score">
                <b>{ratingLabel(avg)}</b>
                <Stars value={Math.round(avg)} size={10} />
              </div>
              <div className="fav-score">
                <b>{reviews.length}</b>
                <span className="small">avis</span>
              </div>
            </div>
          ) : (
            <div className="row gap" style={{ marginTop: 6 }}>
              <Star size={14} fill="currentColor" />
              <b>{ratingLabel(avg)}</b> ·{' '}
              <a href="#avis" className="underline">
                {reviews.length} avis
              </a>
            </div>
          )}
          <hr />
          <Link to={`/users/${l.hostId}`} className="row gap host-line">
            <Avatar name={hostName} seed={host?.seed ?? 4} size={44} />
            <div>
              <b>
                {l.hotel ? 'Établissement : ' : 'Hôte : '}
                {hostName}
              </b>
              <div className="muted small">
                {l.hotel ? (
                  "Hôtel référencé à partir d'informations publiques"
                ) : (
                  <>
                    {host?.superhost ? 'Super-hôte · ' : ''}
                    {years > 0
                      ? `Hôte depuis ${years} an${years > 1 ? 's' : ''}`
                      : 'Nouveau sur AtlasBNB'}
                  </>
                )}
              </div>
            </div>
          </Link>
          <hr />
          <div className="highlights">
            {l.instant && bookable && (
              <div>
                <Zap />
                <div>
                  <b>Réservation instantanée</b>
                  <div className="muted small">
                    Réservez sans attendre la confirmation de l'hôte.
                  </div>
                </div>
              </div>
            )}
            {demo && (
              <div>
                <DoorOpen />
                <div>
                  <b>Arrivée autonome</b>
                  <div className="muted small">Récupérez les clés auprès du gardien.</div>
                </div>
              </div>
            )}
            {demo && reviews.length > 0 && (
              <div>
                <MapPin />
                <div>
                  <b>Emplacement idéal</b>
                  <div className="muted small">
                    Les voyageurs saluent l'emplacement dans leurs avis.
                  </div>
                </div>
              </div>
            )}
            {!l.hotel && (
              <div>
                <CalendarX />
                <div>
                  <b>{CANCEL_TEXT[l.cancellation]}</b>
                </div>
              </div>
            )}
          </div>
          <hr />
          <p className="pre">{l.description}</p>
          {!l.hotel && l.bedrooms > 0 && (
            <>
              <hr />
              <h2>Où vous dormirez</h2>
              <div className="sleep">
                {Array.from({ length: l.bedrooms }, (_, i) => (
                  <div key={i} className="sleep-card">
                    <div className={'sleep-img' + (l.photos?.length ? ' ph' : '')}>
                      {l.photos?.length ? (
                        <BedDouble size={36} />
                      ) : (
                        <Photo seed={l.seed + i} v={2} />
                      )}
                    </div>
                    <b>Chambre {i + 1}</b>
                    <div className="muted small">{i === 0 ? '1 lit double' : '2 lits simples'}</div>
                  </div>
                ))}
              </div>
            </>
          )}
          <hr />
          <h2>Ce que propose {l.hotel ? 'cet établissement' : 'ce logement'}</h2>
          <div className="amen">
            {amen.slice(0, 10).map(a => (
              <div key={a}>
                <Check size={18} /> {a}
              </div>
            ))}
          </div>
          {amen.length > 10 && (
            <button className="outline-btn" onClick={() => setAllAmen(true)}>
              Afficher les {amen.length} équipements
            </button>
          )}
          {bookable && (
            <>
              <hr />
              <h2>
                {pb ? `${pb.n} nuit${pb.n > 1 ? 's' : ''} à ${l.city}` : 'Sélectionnez vos dates'}
              </h2>
              <div className="muted">
                {pb
                  ? `${fmtDate(start!, { day: 'numeric', month: 'long', year: 'numeric' })} – ${fmtDate(end!, { day: 'numeric', month: 'long', year: 'numeric' })}`
                  : `Séjour minimum : ${l.minNights} nuit${l.minNights > 1 ? 's' : ''}`}
              </div>
              {err && <p className="err small">{err}</p>}
              {calendar}
            </>
          )}
        </div>
        <aside className="room-side">
          {bookable && (
            <>
              <div className="book-box">
                <div className="row between">
                  <div>
                    <span className="price">{money(pb ? pb.nightly : l.price)}</span> par nuit
                  </div>
                  <span className="small">
                    <Star size={12} fill="currentColor" /> {ratingLabel(avg)} · {reviews.length}{' '}
                    avis
                  </span>
                </div>
                <div className="book-fields">
                  <button onClick={() => setCalOpen(true)}>
                    <label>Arrivée</label>
                    {start
                      ? fmtDate(start, { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : 'Ajouter'}
                  </button>
                  <button onClick={() => setCalOpen(true)}>
                    <label>Départ</label>
                    {end
                      ? fmtDate(end, { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : 'Ajouter'}
                  </button>
                  <div className="full">
                    <label>Voyageurs</label>
                    <Counter
                      label={`${g} voyageur${g > 1 ? 's' : ''}`}
                      sub={`Maximum ${l.guests}`}
                      value={g}
                      min={1}
                      max={l.guests}
                      onChange={setGuests}
                    />
                  </div>
                </div>
                <button className="btn block big" onClick={reserve} disabled={!!err}>
                  {pb
                    ? l.instant
                      ? 'Réserver'
                      : 'Demander à réserver'
                    : 'Vérifier la disponibilité'}
                </button>
                {err && <p className="err small">{err}</p>}
                {pb && (
                  <>
                    <p className="center muted small">
                      Aucun montant ne vous sera débité pour le moment
                    </p>
                    <div className="lines">
                      <div>
                        <span className="underline">
                          {money(pb.nightly)} x {pb.n} nuit{pb.n > 1 ? 's' : ''}
                        </span>
                        <span>{money(pb.base)}</span>
                      </div>
                      {pb.discount > 0 && (
                        <div className="good">
                          <span>Réduction séjour long</span>
                          <span>-{money(pb.discount)}</span>
                        </div>
                      )}
                      <div>
                        <span className="underline">Frais de ménage</span>
                        <span>{money(pb.cleaning)}</span>
                      </div>
                      <div>
                        <span className="underline">Frais de service AtlasBNB</span>
                        <span>{money(pb.service)}</span>
                      </div>
                      <hr />
                      <div className="strong">
                        <span>Total</span>
                        <span>{money(pb.total)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <button className="link center block" onClick={() => setContact(true)}>
                <MessageSquare size={14} /> Contacter l'hôte
              </button>
            </>
          )}
          {l.hotel && (
            <div className="book-box">
              <div>
                <span className="muted small">À partir de </span>
                <span className="price">{money(l.price)}</span> par nuit
              </div>
              <p className="muted small">
                Prix indicatif estimé par AtlasBNB, à confirmer avec l'hôtel.
              </p>
              <div className="notice">
                La réservation en ligne de cet établissement n'est pas encore ouverte sur AtlasBNB.
                Contactez l'hôtel directement pour connaître ses disponibilités et ses tarifs.
              </div>
            </div>
          )}
          {mine && (
            <div className="book-box">
              <b>C'est votre annonce</b>
              <p className="muted small">
                Voici ce que voient les voyageurs. Vous ne pouvez pas réserver votre propre
                logement.
              </p>
              <Link to={`/host/edit/${l.id}`} className="btn dark block">
                <Pencil size={16} /> Modifier l'annonce
              </Link>
              <Link to={`/hosting/calendar?l=${l.id}`} className="outline-btn block">
                Calendrier et prix
              </Link>
            </div>
          )}
        </aside>
      </div>
      <hr />
      <section id="avis">
        <h2>
          <Star size={20} fill="currentColor" /> {ratingLabel(avg)} · {reviews.length} avis
        </h2>
        {reviews.length > 0 && (
          <div className="rev-cats">
            {cats.map((c, i) => (
              <div key={c}>
                <span>{c}</span>
                <b>{Math.min(5, avg + ((i % 3) - 1) * 0.05).toFixed(1)}</b>
              </div>
            ))}
          </div>
        )}
        {!reviews.length && (
          <p className="muted">
            {l.hotel
              ? "Pas encore d'avis sur AtlasBNB pour cet établissement."
              : "Pas encore d'avis pour ce logement."}
          </p>
        )}
        <div className="reviews">
          {reviews.slice(0, 6).map(r => (
            <Rev key={r.id} r={r} />
          ))}
        </div>
        {reviews.length > 6 && (
          <button className="outline-btn" onClick={() => setAllRev(true)}>
            Afficher les {reviews.length} avis
          </button>
        )}
      </section>
      <hr />
      <section>
        <h2>Où se situe {l.hotel ? "l'établissement" : 'le logement'}</h2>
        <div className="muted">
          {l.area}, {l.city}, {l.country}
        </div>
        <div style={{ height: 380, marginTop: 16 }}>
          <MapView items={[l]} />
        </div>
        {!l.hotel && (
          <p className="muted small">L'adresse exacte est communiquée après la réservation.</p>
        )}
      </section>
      <hr />
      <section className="host-section">
        <h2>{l.hotel ? "À propos de l'établissement" : 'Faites connaissance avec votre hôte'}</h2>
        <div className="host-card-row">
          <Link to={`/users/${l.hostId}`} className="host-card">
            <Avatar name={hostName} seed={host?.seed ?? 4} size={90} />
            <h3>{hostName}</h3>
            {host?.superhost && (
              <div className="small">
                <Award size={14} /> Super-hôte
              </div>
            )}
            <div className="host-stats">
              <div>
                <b>{reviews.length}</b>
                <span>avis</span>
              </div>
              <div>
                <b>{ratingLabel(avg)}</b>
                <span>note</span>
              </div>
            </div>
          </Link>
          <div>
            <p>{host?.bio}</p>
            {demo && (
              <p>
                <b>Taux de réponse :</b> 100 %<br />
                <b>Délai de réponse :</b> moins d'une heure
              </p>
            )}
            {bookable && (
              <>
                <button className="btn dark" onClick={() => setContact(true)}>
                  Envoyer un message à l'hôte
                </button>
                <p className="muted small row gap" style={{ marginTop: 16 }}>
                  <ShieldCheck size={16} /> Pour protéger votre paiement, ne transférez jamais
                  d'argent en dehors d'AtlasBNB.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
      <hr />
      <section>
        <h2>À savoir</h2>
        <div className="know">
          <div>
            <h3>Règlement intérieur</h3>
            <p>
              Arrivée après {l.checkIn}
              <br />
              Départ avant {l.checkOut}
              {!l.hotel && (
                <>
                  <br />
                  {l.guests} voyageurs maximum
                  <br />
                  Pas de fêtes
                </>
              )}
            </p>
          </div>
          <div>
            <h3>Sécurité et {l.hotel ? 'équipements' : 'logement'}</h3>
            <p>
              {l.amenities.includes('smoke') ? 'Détecteur de fumée' : 'Pas de détecteur de fumée'}
              <br />
              {l.amenities.includes('guard') ? 'Gardien sur place' : 'Pas de gardien'}
              <br />
              {l.amenities.includes('generator')
                ? 'Groupe électrogène en cas de coupure'
                : 'Pas de groupe électrogène'}
            </p>
          </div>
          <div>
            <h3>Conditions d'annulation</h3>
            <p>{l.hotel ? "Selon les conditions de l'hôtel." : CANCEL_TEXT[l.cancellation]}</p>
            {!l.hotel && (
              <Link to="/help/annuler" className="underline">
                En savoir plus
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mobile-book">
        {bookable && (
          <>
            <div>
              <b>{money(pb ? pb.nightly : l.price)}</b> nuit
              <div className={'small' + (err ? ' err' : ' underline')}>
                {err ?? (pb ? `${fmtDate(start!)} – ${fmtDate(end!)}` : 'Choisir des dates')}
              </div>
            </div>
            <button className="btn" onClick={reserve}>
              {pb ? 'Réserver' : 'Dates'}
            </button>
          </>
        )}
        {l.hotel && (
          <div>
            <span className="small muted">À partir de </span>
            <b>{money(l.price)}</b> nuit
            <div className="small muted">Prix indicatif, réservation directe auprès de l'hôtel</div>
          </div>
        )}
        {mine && (
          <>
            <b>Votre annonce</b>
            <Link to={`/host/edit/${l.id}`} className="btn dark">
              Modifier
            </Link>
          </>
        )}
      </div>

      {gallery && (
        <div
          className="gallery-full"
          role="dialog"
          aria-modal="true"
          aria-label="Toutes les photos"
          onKeyDown={e => e.key === 'Escape' && setGallery(false)}
        >
          <button className="icon-btn" autoFocus onClick={() => setGallery(false)}>
            <ChevronLeft /> Retour
          </button>
          <div className="gf-list">
            {shots.map((v, i) => (
              <div key={i} className={i % 3 === 0 ? 'big' : ''}>
                <ListingPhoto l={l} v={v} />
              </div>
            ))}
          </div>
        </div>
      )}
      <Modal
        open={allAmen}
        onClose={() => setAllAmen(false)}
        title={`Ce que propose ${l.hotel ? 'cet établissement' : 'ce logement'}`}
      >
        <div className="amen col">
          {amen.map(a => (
            <div key={a}>
              <Check size={18} /> {a}
            </div>
          ))}
        </div>
      </Modal>
      <Modal open={allRev} onClose={() => setAllRev(false)} title={`${reviews.length} avis`} wide>
        <div className="reviews one">
          {reviews.map(r => (
            <Rev key={r.id} r={r} />
          ))}
        </div>
      </Modal>
      <Modal
        open={calOpen}
        onClose={() => setCalOpen(false)}
        title="Choisissez vos dates"
        wide
        footer={
          <>
            <button
              className="link"
              onClick={() => {
                setStart(undefined)
                setEnd(undefined)
              }}
            >
              Effacer
            </button>
            <button className="btn dark" onClick={() => setCalOpen(false)}>
              Fermer
            </button>
          </>
        }
      >
        {err && <p className="err small">{err}</p>}
        {calendar}
      </Modal>
      <Modal
        open={contact}
        onClose={() => setContact(false)}
        title={`Contacter ${hostName}`}
        footer={
          <button className="btn" disabled={!msg.trim()} onClick={sendMsg}>
            Envoyer le message
          </button>
        }
      >
        <p className="muted">Présentez-vous et dites à l'hôte ce qui vous amène.</p>
        <textarea
          className="input"
          rows={5}
          value={msg}
          onChange={e => setMsg(e.target.value)}
          placeholder={`Bonjour ${hostName}, je prévois de venir à ${l.city}…`}
          aria-label="Votre message"
        />
      </Modal>
    </main>
  )
}

function Rev({ r }: { r: { authorId: string; date: string; rating: number; text: string } }) {
  return (
    <div className="review">
      <div className="row gap">
        <Avatar name={r.authorId} seed={r.authorId.length} />
        <div>
          <b>{r.authorId}</b>
          <div className="muted small">{r.date}</div>
        </div>
      </div>
      <Stars value={r.rating} size={11} />
      <p>{r.text}</p>
    </div>
  )
}

/* ---------- Réservation et paiement ---------- */
export function Book() {
  const { id = '' } = useParams()
  const [sp] = useSearchParams()
  const {
    listing,
    money,
    me,
    requireAuth,
    set,
    prices,
    settings,
    notify,
    unavailable,
    postMessages,
  } = useStore()
  const nav = useNavigate()
  const l = listing(id)
  const start = sp.get('in') ?? '',
    end = sp.get('out') ?? ''
  const guests = int(sp.get('guests')) || 1
  const [pay, setPay] = useState<'card' | 'mobile'>('card')
  const [plan, setPlan] = useState<'full' | 'split'>('full')
  const [card, setCard] = useState({ num: '', exp: '', cvc: '', zip: '' })
  const [phone, setPhone] = useState(me?.phone ?? '')
  const [op, setOp] = useState('M-Pesa')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!l) return <NotFound />
  const back = (
    <button className="icon-btn" onClick={() => nav(-1)} aria-label="Retour">
      <ChevronLeft />
    </button>
  )
  if (l.hotel || l.hostId === 'me')
    return (
      <main className="wrap narrow book">
        <div className="row gap">
          {back}
          <h1>Réservation indisponible</h1>
        </div>
        <Empty
          title={
            l.hotel
              ? "La réservation en ligne de cet établissement n'est pas encore ouverte."
              : 'Vous ne pouvez pas réserver votre propre logement.'
          }
        >
          <Link to={`/rooms/${l.id}`} className="btn">
            Retour à l'annonce
          </Link>
        </Empty>
      </main>
    )
  // Les paramètres d'URL ne sont pas fiables : dates, durée, disponibilité et capacité sont revérifiées ici.
  const err = busy ? null : stayError(l, start, end, guests, unavailable(l.id))
  if (err)
    return (
      <main className="wrap narrow book">
        <div className="row gap">
          {back}
          <h1>Réservation impossible</h1>
        </div>
        <Empty title={err}>
          <Link to={`/rooms/${l.id}`} className="btn">
            Choisir d'autres dates
          </Link>
        </Empty>
      </main>
    )
  const pb = priceBreakdown(l, start, end, prices[l.id])
  const hostName = hostOf(l.hostId)?.name ?? 'Hôte'
  const digits = card.num.replace(/\D/g, '')
  const valid =
    pay === 'card'
      ? digits.length >= 12 && /^(0[1-9]|1[0-2])\/?\d{2}$/.test(card.exp) && card.cvc.length >= 3
      : phone.replace(/\D/g, '').length >= 9
  const confirm = () =>
    requireAuth(() => {
      setBusy(true)
      window.setTimeout(() => {
        const b: Booking = {
          id: 'b' + Date.now(),
          listingId: l.id,
          start,
          end,
          guests,
          total: pb.total,
          status: l.instant ? 'confirmed' : 'pending',
          created: Date.now(),
          message: message.trim() || undefined,
        }
        // Seuls les 4 derniers chiffres de la carte sont conservés
        set(s => ({
          bookings: [b, ...s.bookings],
          settings: pay === 'card' ? { ...s.settings, cardLast4: digits.slice(-4) } : s.settings,
        }))
        postMessages({ listingId: l.id, withId: l.hostId, withName: hostName }, [
          ...(b.message ? [{ from: 'me', text: b.message, t: Date.now() }] : []),
          {
            from: l.hostId,
            text: l.instant
              ? `Votre réservation du ${fmtDate(start)} au ${fmtDate(end)} est confirmée. J'ai hâte de vous accueillir !`
              : 'Merci pour votre demande, je vous réponds très vite.',
            t: Date.now() + 1000,
          },
        ])
        notify(l.instant ? 'Réservation confirmée' : "Demande envoyée à l'hôte")
        nav(`/trips/${b.id}?new=1`)
      }, 900)
    })
  return (
    <main className="wrap narrow book">
      <div className="row gap">
        {back}
        <h1>{l.instant ? 'Confirmer et payer' : 'Demande de réservation'}</h1>
      </div>
      <div className="book-cols">
        <div>
          <h2>Votre voyage</h2>
          <div className="row between">
            <div>
              <b>Dates</b>
              <div>
                {fmtDate(start, { day: 'numeric', month: 'long' })} –{' '}
                {fmtDate(end, { day: 'numeric', month: 'long' })}
              </div>
            </div>
            <Link
              className="underline strong"
              to={`/rooms/${l.id}?in=${start}&out=${end}&guests=${guests}`}
            >
              Modifier
            </Link>
          </div>
          <div className="row between" style={{ marginTop: 16 }}>
            <div>
              <b>Voyageurs</b>
              <div>
                {guests} voyageur{guests > 1 ? 's' : ''}
              </div>
            </div>
          </div>
          <hr />
          <h2>Choisissez quand payer</h2>
          <label className={'radio-card' + (plan === 'full' ? ' on' : '')}>
            <input type="radio" checked={plan === 'full'} onChange={() => setPlan('full')} />
            <div>
              <b>Payer {money(pb.total)} maintenant</b>
            </div>
          </label>
          <label className={'radio-card' + (plan === 'split' ? ' on' : '')}>
            <input type="radio" checked={plan === 'split'} onChange={() => setPlan('split')} />
            <div>
              <b>Payer une partie maintenant, le reste plus tard</b>
              <div className="muted small">
                {money(Math.round(pb.total / 2))} aujourd'hui,{' '}
                {money(pb.total - Math.round(pb.total / 2))} le {fmtDate(start)}. Sans frais.
              </div>
            </div>
          </label>
          <hr />
          <h2>Payer avec</h2>
          <div className="seg">
            <button
              className={pay === 'card' ? 'on' : ''}
              aria-pressed={pay === 'card'}
              onClick={() => setPay('card')}
            >
              Carte bancaire
            </button>
            <button
              className={pay === 'mobile' ? 'on' : ''}
              aria-pressed={pay === 'mobile'}
              onClick={() => setPay('mobile')}
            >
              Mobile money
            </button>
          </div>
          {pay === 'card' ? (
            <div className="form-grid">
              <input
                className="input span2"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Numéro de carte"
                placeholder="Numéro de carte"
                value={card.num}
                onChange={e =>
                  setCard({ ...card, num: e.target.value.replace(/[^\d ]/g, '').slice(0, 19) })
                }
              />
              <input
                className="input"
                aria-label="Expiration (MM/AA)"
                placeholder="Expiration (MM/AA)"
                value={card.exp}
                onChange={e =>
                  setCard({ ...card, exp: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })
                }
              />
              <input
                className="input"
                inputMode="numeric"
                autoComplete="off"
                aria-label="CVC"
                placeholder="CVC"
                value={card.cvc}
                onChange={e =>
                  setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })
                }
              />
              <input
                className="input span2"
                aria-label="Code postal"
                placeholder="Code postal"
                value={card.zip}
                onChange={e => setCard({ ...card, zip: e.target.value })}
              />
              {settings.cardLast4 && (
                <p className="muted small span2">
                  Carte utilisée la dernière fois : se terminant par {settings.cardLast4}. Par
                  sécurité, le numéro complet n'est jamais enregistré.
                </p>
              )}
            </div>
          ) : (
            <div className="form-grid">
              <select
                className="input span2"
                aria-label="Opérateur"
                value={op}
                onChange={e => setOp(e.target.value)}
              >
                {['M-Pesa', 'Orange Money', 'Airtel Money', 'Afrimoney'].map(o => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <input
                className="input span2"
                inputMode="tel"
                aria-label="Numéro de téléphone"
                placeholder="Numéro de téléphone (+243…)"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
              <p className="muted small span2">
                Vous recevrez une demande de confirmation sur votre téléphone. (Simulation dans cet
                aperçu.)
              </p>
            </div>
          )}
          <hr />
          <h2>Écrire à l'hôte</h2>
          <p className="muted">Dites à {hostName} pourquoi vous voyagez et qui vous accompagne.</p>
          <textarea
            className="input"
            rows={4}
            value={message}
            onChange={e => setMessage(e.target.value)}
            aria-label="Message à l'hôte"
          />
          <hr />
          <h2>Conditions d'annulation</h2>
          <p>
            {CANCEL_TEXT[l.cancellation]}{' '}
            <Link to="/help/annuler" className="underline">
              En savoir plus
            </Link>
          </p>
          <hr />
          {!me && <p className="muted">Vous devrez vous connecter pour finaliser.</p>}
          <p className="small muted">
            En sélectionnant le bouton ci-dessous, j'accepte le règlement intérieur de l'hôte et les
            conditions d'AtlasBNB.
          </p>
          <button className="btn big" disabled={!valid || busy} onClick={confirm}>
            {busy ? 'Traitement…' : l.instant ? 'Confirmer et payer' : 'Envoyer la demande'}
          </button>
          {!valid && (
            <p className="muted small">
              Renseignez votre moyen de paiement pour continuer. (Paiement simulé, aucune carte
              n'est débitée.)
            </p>
          )}
        </div>
        <aside>
          <div className="book-box sticky">
            <div className="row gap">
              <div className="thumb">
                <ListingPhoto l={l} />
              </div>
              <div>
                <b>{l.title}</b>
                <div className="muted small">{l.type}</div>
              </div>
            </div>
            <hr />
            <h3>Détail du prix</h3>
            <div className="lines">
              <div>
                <span>
                  {money(pb.nightly)} x {pb.n} nuit{pb.n > 1 ? 's' : ''}
                </span>
                <span>{money(pb.base)}</span>
              </div>
              {pb.discount > 0 && (
                <div className="good">
                  <span>Réduction séjour long</span>
                  <span>-{money(pb.discount)}</span>
                </div>
              )}
              <div>
                <span>Frais de ménage</span>
                <span>{money(pb.cleaning)}</span>
              </div>
              <div>
                <span>Frais de service</span>
                <span>{money(pb.service)}</span>
              </div>
              <hr />
              <div className="strong">
                <span>Total ({settings.currency})</span>
                <span>{money(pb.total)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

/* ---------- Voyages ---------- */
const STATUS = {
  confirmed: 'Confirmée',
  pending: "En attente de l'hôte",
  cancelled: 'Annulée',
} as const

function TripCard({ b }: { b: Booking }) {
  const { listing } = useStore()
  const l = listing(b.listingId)
  if (!l) return null
  return (
    <Link to={`/trips/${b.id}`} className="trip">
      <div className="trip-img">
        <ListingPhoto l={l} />
      </div>
      <div>
        <b>{l.city}</b>
        <div className="muted small">{l.title}</div>
        <div className="small">
          {fmtDate(b.start)} – {fmtDate(b.end, { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
        <span className={'status ' + b.status}>{STATUS[b.status]}</span>
      </div>
    </Link>
  )
}

export function Trips() {
  const { bookings, me, setAuthOpen } = useStore()
  const today = todayISO()
  if (!me)
    return (
      <main className="wrap">
        <h1>Voyages</h1>
        <Empty title="Connectez-vous pour voir vos voyages">
          <button className="btn" onClick={() => setAuthOpen(true)}>
            Connexion
          </button>
        </Empty>
      </main>
    )
  const up = bookings.filter(b => b.end >= today && b.status !== 'cancelled')
  const past = bookings.filter(b => b.end < today || b.status === 'cancelled')
  return (
    <main className="wrap">
      <h1>Voyages</h1>
      {!up.length ? (
        <div className="empty-trip">
          <div>
            <h2>Aucun voyage réservé… pour l'instant !</h2>
            <p className="muted">
              Il est temps de dépoussiérer vos bagages et de préparer votre prochaine aventure.
            </p>
            <Link to="/" className="outline-btn">
              Commencer les recherches
            </Link>
          </div>
          <div className="et-img">
            <Photo seed={8} v={0} />
          </div>
        </div>
      ) : (
        <>
          <h2>À venir</h2>
          <div className="trips">
            {up.map(b => (
              <TripCard key={b.id} b={b} />
            ))}
          </div>
        </>
      )}
      {past.length > 0 && (
        <>
          <h2 style={{ marginTop: 40 }}>Voyages passés et annulés</h2>
          <div className="trips">
            {past.map(b => (
              <TripCard key={b.id} b={b} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export function TripDetail() {
  const { id = '' } = useParams()
  const [sp] = useSearchParams()
  const { bookings, listing, money, set, notify, myReviews, me } = useStore()
  const [cancel, setCancel] = useState(false)
  const [rev, setRev] = useState(false)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const b = bookings.find(x => x.id === id)
  const l = b && listing(b.listingId)
  if (!b || !l) return <NotFound />
  const host = hostOf(l.hostId)
  const today = todayISO()
  const n = nightsBetween(b.start, b.end)
  const refund = refundFor(l.cancellation, b.total, nightsBetween(today, b.start))
  const reviewed = myReviews.some(r => r.listingId === l.id)
  // Un avis n'est possible qu'après un séjour confirmé et terminé
  const stayOver = b.status === 'confirmed' && b.end <= today
  return (
    <main className="wrap narrow">
      {sp.get('new') && (
        <div className="success" role="status">
          <Check />{' '}
          {b.status === 'confirmed'
            ? 'Votre réservation est confirmée ! Vous allez à ' + l.city + '.'
            : "Demande envoyée. L'hôte a 24 h pour répondre."}
        </div>
      )}
      <div className="trip-hero">
        <ListingPhoto l={l} />
      </div>
      <h1>{l.title}</h1>
      <div className="trip-grid">
        <div>
          <b>Arrivée</b>
          <div>{fmtDate(b.start, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
          <div className="muted">{l.checkIn}</div>
        </div>
        <div>
          <b>Départ</b>
          <div>{fmtDate(b.end, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
          <div className="muted">{l.checkOut}</div>
        </div>
        <div>
          <b>Voyageurs</b>
          <div>{b.guests}</div>
        </div>
        <div>
          <b>Statut</b>
          <div>
            <span className={'status ' + b.status}>{STATUS[b.status]}</span>
          </div>
        </div>
      </div>
      <hr />
      <div className="trip-actions">
        <Link to="/inbox" className="row gap">
          <MessageSquare size={20} /> Envoyer un message à {host?.name ?? "l'hôte"}
        </Link>
        <Link to={`/rooms/${l.id}`} className="row gap">
          <Key size={20} /> Afficher l'annonce
        </Link>
        <span className="row gap">
          <MapPin size={20} /> {l.area}, {l.city} (adresse exacte envoyée 48 h avant)
        </span>
        <span className="row gap">
          <Wifi size={20} /> Wi-Fi : code communiqué à l'arrivée
        </span>
      </div>
      <hr />
      <h2>Informations de paiement</h2>
      <div className="lines">
        <div>
          <span>
            {n} nuit{n > 1 ? 's' : ''}
          </span>
          <span></span>
        </div>
        <div className="strong">
          <span>Total payé</span>
          <span>{money(b.total)}</span>
        </div>
        <div className="muted small">
          <span>Réservation n° {b.id.toUpperCase()}</span>
          <span></span>
        </div>
      </div>
      <hr />
      <div className="row gap wrap-row">
        {b.status !== 'cancelled' && b.end > today && (
          <button className="outline-btn" onClick={() => setCancel(true)}>
            Annuler la réservation
          </button>
        )}
        {stayOver && !reviewed && (
          <button className="btn" onClick={() => setRev(true)}>
            Laisser un avis
          </button>
        )}
        {!stayOver && b.status !== 'cancelled' && (
          <span className="muted small">Vous pourrez laisser un avis après votre séjour.</span>
        )}
        {reviewed && <span className="muted">Merci, votre avis est publié.</span>}
      </div>
      <Modal
        open={cancel}
        onClose={() => setCancel(false)}
        title="Annuler la réservation"
        footer={
          <>
            <button className="link" onClick={() => setCancel(false)}>
              Garder
            </button>
            <button
              className="btn"
              onClick={() => {
                set(s => ({
                  bookings: s.bookings.map(x =>
                    x.id === b.id ? { ...x, status: 'cancelled' } : x,
                  ),
                }))
                setCancel(false)
                notify('Réservation annulée')
              }}
            >
              Confirmer l'annulation
            </button>
          </>
        }
      >
        <p>
          Selon les conditions{' '}
          <b>
            {{ flexible: 'flexibles', moderate: 'modérées', strict: 'strictes' }[l.cancellation]}
          </b>{' '}
          de l'hôte, vous serez remboursé de :
        </p>
        <p className="price">{money(refund)}</p>
        <p className="muted small">
          Le remboursement arrive sous 5 à 10 jours ouvrés. (Simulation.)
        </p>
      </Modal>
      <Modal
        open={rev}
        onClose={() => setRev(false)}
        title="Votre avis"
        footer={
          <button
            className="btn"
            disabled={text.trim().length < 10}
            onClick={() => {
              set(s => ({
                myReviews: [
                  {
                    id: 'mr' + Date.now(),
                    listingId: l.id,
                    authorId: me?.name ?? 'Vous',
                    date: monthLabel(),
                    rating,
                    text: text.trim(),
                  },
                  ...s.myReviews,
                ],
              }))
              setRev(false)
              notify('Avis publié')
            }}
          >
            Publier
          </button>
        }
      >
        <p>Comment s'est passé votre séjour à {l.city} ?</p>
        <Stars value={rating} onChange={setRating} size={30} />
        <textarea
          className="input"
          rows={5}
          value={text}
          onChange={e => setText(e.target.value)}
          aria-label="Votre avis"
          placeholder="Racontez ce que vous avez aimé (10 caractères minimum)"
        />
      </Modal>
    </main>
  )
}

/* ---------- Favoris ---------- */
export function Wishlists() {
  const { wishlists, listing, me, setAuthOpen } = useStore()
  if (!me)
    return (
      <main className="wrap">
        <h1>Favoris</h1>
        <Empty title="Connectez-vous pour voir vos favoris">
          <button className="btn" onClick={() => setAuthOpen(true)}>
            Connexion
          </button>
        </Empty>
      </main>
    )
  return (
    <main className="wrap">
      <h1>Favoris</h1>
      {!wishlists.length && (
        <Empty title="Créez votre première liste de favoris">
          <p className="muted">
            Pendant vos recherches, cliquez sur le cœur pour enregistrer les logements qui vous
            plaisent.
          </p>
          <Link to="/" className="btn">
            Explorer
          </Link>
        </Empty>
      )}
      <div className="wl-grid">
        {wishlists.map(w => {
          const ls = w.ids.map(listing).filter(Boolean) as Listing[]
          return (
            <Link key={w.id} to={`/wishlists/${w.id}`} className="wl">
              <div className="wl-img">
                {ls[0] ? (
                  <ListingPhoto l={ls[0]} />
                ) : (
                  <div className="ph">
                    <Heart />
                  </div>
                )}
              </div>
              <b>{w.name}</b>
              <div className="muted small">
                {w.ids.length} enregistré{w.ids.length > 1 ? 's' : ''}
              </div>
            </Link>
          )
        })}
      </div>
    </main>
  )
}

export function WishlistDetail() {
  const { id = '' } = useParams()
  const { wishlists, listing, set, notify } = useStore()
  const nav = useNavigate()
  const w = wishlists.find(x => x.id === id)
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState(w?.name ?? '')
  if (!w) return <NotFound />
  const ls = w.ids.map(listing).filter(Boolean) as Listing[]
  return (
    <div className="search-layout">
      <section className="results">
        <div className="row between">
          <button className="icon-btn" onClick={() => nav('/wishlists')} aria-label="Retour">
            <ChevronLeft />
          </button>
          <button className="link" onClick={() => setEdit(true)}>
            Paramètres
          </button>
        </div>
        <h1>{w.name}</h1>
        {!ls.length && (
          <Empty title="Aucun logement enregistré">
            <Link to="/" className="btn">
              Explorer
            </Link>
          </Empty>
        )}
        <div className="grid g2">
          {ls.map(l => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      </section>
      <aside className="map-col">
        <MapView items={ls} />
      </aside>
      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Paramètres"
        footer={
          <>
            <button
              className="link"
              onClick={() => {
                set(s => ({ wishlists: s.wishlists.filter(x => x.id !== id) }))
                notify('Liste supprimée')
                nav('/wishlists')
              }}
            >
              Supprimer la liste
            </button>
            <button
              className="btn dark"
              disabled={!name.trim()}
              onClick={() => {
                set(s => ({
                  wishlists: s.wishlists.map(x => (x.id === id ? { ...x, name: name.trim() } : x)),
                }))
                setEdit(false)
              }}
            >
              Enregistrer
            </button>
          </>
        }
      >
        <label className="field">
          Nom
          <input
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={50}
          />
        </label>
      </Modal>
    </div>
  )
}

export function NotFound() {
  return (
    <main className="wrap">
      <Empty title="Oups, cette page est introuvable">
        <p className="muted">Le lien est peut-être cassé ou la page a été supprimée.</p>
        <Link to="/" className="btn">
          Retour à l'accueil
        </Link>
      </Empty>
    </main>
  )
}
