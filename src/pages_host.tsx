import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Home as HomeIcon,
  Building2,
  Castle,
  Tent,
  BedDouble,
  Warehouse,
  DoorOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Upload,
  TrendingUp,
  CalendarDays,
  Star,
  Plus,
  Pencil,
} from 'lucide-react'
import { AMENITIES, QUARTIERS, iso, type Listing } from './data'
import { useStore, type Booking } from './store'
import {
  HOST_FEE,
  GUEST_FEE,
  addDays,
  dateRange,
  fmtDate,
  monthStart,
  nightsBetween,
  todayISO,
} from './lib'
import { Photo, ListingPhoto } from './Photo'
import { Counter } from './ui'
import { Empty, NotFound } from './pages_guest'

/* ---------- Devenir hôte ---------- */
export function HostLanding() {
  const { money, requireAuth } = useStore()
  const nav = useNavigate()
  const [nights, setNights] = useState(10)
  const [city, setCity] = useState('Lubumbashi, Golf')
  const avg: Record<string, number> = {
    'Lubumbashi, Golf': 110,
    'Lubumbashi, Centre-ville': 85,
    'Lubumbashi, Bel-Air': 75,
    'Lubumbashi, Lac Kipopo': 95,
    'Kolwezi, Centre-ville': 90,
    'Kolwezi, Manika': 80,
  }
  return (
    <main>
      <section className="host-hero wrap">
        <div>
          <h1>
            Votre logement pourrait vous rapporter{' '}
            <span className="accent">{money(avg[city] * nights)}</span>
          </h1>
          <p className="muted">
            {nights} nuits à environ {money(avg[city])} par nuit (estimation)
          </p>
          <input
            type="range"
            min={1}
            max={30}
            value={nights}
            onChange={e => setNights(+e.target.value)}
            aria-label="Nombre de nuits"
            className="w100"
          />
          <select
            className="input"
            value={city}
            onChange={e => setCity(e.target.value)}
            aria-label="Quartier"
          >
            {Object.keys(avg).map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="btn big" onClick={() => requireAuth(() => nav('/host/new'))}>
            Commencer
          </button>
        </div>
        <div className="host-hero-img">
          <Photo seed={12} v={0} />
        </div>
      </section>
      <section className="wrap steps3">
        <h2 className="section-title">Accueillir sur AtlasBNB, c'est simple</h2>
        <div className="grid g3">
          {[
            [
              'Décrivez votre logement',
              'Quelques informations de base : type, emplacement, capacités.',
            ],
            [
              'Ajoutez des photos et un titre',
              'Cinq photos au minimum, un titre et une description.',
            ],
            ['Fixez votre prix et publiez', 'Choisissez un prix, vos conditions, et publiez.'],
          ].map(([t, d], i) => (
            <div key={t} className="step-card">
              <b className="step-n">{i + 1}</b>
              <h3>{t}</h3>
              <p className="muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap protect">
        <h2>Une protection pour chaque hôte</h2>
        <p className="muted">
          Vérification de l'identité des voyageurs, paiement sécurisé avant l'arrivée et assistance
          24 h/24. (Garanties à définir avant le lancement.)
        </p>
      </section>
    </main>
  )
}

/* ---------- Assistant de création d'annonce ---------- */
const PTYPES = [
  { k: 'Maison', i: HomeIcon },
  { k: 'Appartement', i: Building2 },
  { k: 'Villa', i: Castle },
  { k: 'Cabane', i: Tent },
  { k: "Maison d'hôtes", i: Warehouse },
  { k: 'Loft', i: DoorOpen },
]
const CITIES: Record<string, [number, number, string]> = {
  Lubumbashi: [-11.66, 27.48, 'RDC'],
  Kolwezi: [-10.716, 25.47, 'RDC'],
}
const MAX_PHOTOS = 6
type Draft = {
  ptype: string
  privacy: 'entire' | 'room'
  city: string
  area: string
  address: string
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: string[]
  seed: number
  photos: string[]
  title: string
  description: string
  price: number
  instant: boolean
  cancellation: Listing['cancellation']
  minNights: number
  category: string
}

/** Réduit une image (1000 px max, JPEG) : des photos de téléphone entières satureraient le stockage du navigateur. */
async function shrinkImage(file: File, max = 1000): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * k)
    c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.72)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function draftFrom(l?: Listing): Draft {
  if (l)
    return {
      ptype: l.type === 'Chambre privée' ? 'Maison' : l.type,
      privacy: l.type === 'Chambre privée' ? 'room' : 'entire',
      city: l.city,
      area: l.area,
      address: '',
      guests: l.guests,
      bedrooms: l.bedrooms,
      beds: l.beds,
      baths: l.baths,
      amenities: l.amenities,
      seed: l.seed,
      photos: l.photos ?? [],
      title: l.title,
      description: l.description,
      price: l.price,
      instant: l.instant,
      cancellation: l.cancellation,
      minNights: l.minNights,
      category: l.category,
    }
  return {
    ptype: '',
    privacy: 'entire',
    city: 'Lubumbashi',
    area: '',
    address: '',
    guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    amenities: ['wifi'],
    seed: Math.floor(Math.random() * 90) + 100,
    photos: [],
    title: '',
    description: '',
    price: 60,
    instant: true,
    cancellation: 'moderate',
    minNights: 1,
    category: 'tendance',
  }
}

export function NewListing() {
  const { id } = useParams()
  const { myListings, set, notify, money, me } = useStore()
  const nav = useNavigate()
  const existing = id ? myListings.find(l => l.id === id) : undefined
  const [d, setD] = useState<Draft>(() => draftFrom(existing))
  const [step, setStep] = useState(0)
  const [importing, setImporting] = useState(false)
  if (!me)
    return (
      <main className="wrap">
        <Empty title="Connectez-vous pour créer une annonce" />
      </main>
    )
  if (id && !existing) return <NotFound />
  const steps = [
    'type',
    'privacy',
    'location',
    'basics',
    'amenities',
    'photos',
    'title',
    'description',
    'price',
    'settings',
    'review',
  ]
  const can = [
    !!d.ptype,
    true,
    !!d.area.trim(),
    true,
    true,
    !importing,
    d.title.trim().length >= 5,
    d.description.trim().length >= 20,
    d.price >= 10,
    true,
    true,
  ][step]
  const publish = () => {
    const area = d.area.trim()
    const qq = QUARTIERS.find(x => x[3] === d.city && x[0].toLowerCase() === area.toLowerCase())
    const [lat, lng, country] = qq ? [qq[1], qq[2], 'RDC'] : CITIES[d.city]
    const l: Listing = {
      id: existing?.id ?? 'm' + Date.now(),
      title: d.title.trim(),
      city: d.city,
      area: qq?.[0] ?? area,
      country,
      type: d.privacy === 'room' ? 'Chambre privée' : d.ptype,
      category: d.category,
      lat:
        existing && existing.city === d.city && existing.area === (qq?.[0] ?? area)
          ? existing.lat
          : lat + (Math.random() - 0.5) * 0.03,
      lng:
        existing && existing.city === d.city && existing.area === (qq?.[0] ?? area)
          ? existing.lng
          : lng + (Math.random() - 0.5) * 0.03,
      price: d.price,
      cleaning: existing?.cleaning ?? 15,
      guests: d.guests,
      bedrooms: d.bedrooms,
      beds: d.beds,
      baths: d.baths,
      amenities: d.amenities,
      hostId: 'me',
      description: d.description.trim(),
      seed: d.seed,
      instant: d.instant,
      guestFav: false,
      booked: existing?.booked ?? [],
      minNights: d.minNights,
      cancellation: d.cancellation,
      checkIn: existing?.checkIn ?? '14:00',
      checkOut: existing?.checkOut ?? '11:00',
      photos: d.photos.length ? d.photos : undefined,
    }
    if (existing) {
      set(s => ({ myListings: s.myListings.map(x => (x.id === l.id ? l : x)) }))
      notify('Annonce mise à jour')
    } else {
      // Réservations de démonstration pour remplir le tableau de bord hôte
      const t = todayISO()
      const demo: Booking[] = [
        {
          id: 'hb' + Date.now(),
          listingId: l.id,
          start: addDays(t, 3),
          end: addDays(t, 6),
          guests: 2,
          total: d.price * 3 + l.cleaning,
          status: 'confirmed',
          guestName: 'Grâce',
          created: Date.now(),
        },
        {
          id: 'hb' + (Date.now() + 1),
          listingId: l.id,
          start: addDays(t, 12),
          end: addDays(t, 15),
          guests: Math.min(3, d.guests),
          total: d.price * 3 + l.cleaning,
          status: 'pending',
          guestName: 'Daniel',
          created: Date.now(),
          message: 'Bonjour, nous venons pour un mariage à ' + d.city + '. Merci !',
        },
      ]
      set(s => ({ myListings: [l, ...s.myListings], hostBookings: [...demo, ...s.hostBookings] }))
      notify('Félicitations, votre annonce est publiée !')
    }
    nav('/hosting/listings')
  }
  const tog = (k: string) =>
    setD({
      ...d,
      amenities: d.amenities.includes(k) ? d.amenities.filter(x => x !== k) : [...d.amenities, k],
    })
  const importPhotos = (files: File[]) => {
    if (!files.length) return
    setImporting(true)
    Promise.allSettled(files.slice(0, MAX_PHOTOS).map(f => shrinkImage(f))).then(rs => {
      const ok = rs.flatMap(r => (r.status === 'fulfilled' ? [r.value] : []))
      setD(prev => ({ ...prev, photos: [...prev.photos, ...ok].slice(0, MAX_PHOTOS) }))
      if (ok.length < rs.length) notify("Certaines images n'ont pas pu être importées")
      setImporting(false)
    })
  }
  return (
    <main className="wizard">
      <div className="wiz-body wrap narrow">
        {step === 0 && (
          <>
            <h1>Parmi les propositions suivantes, laquelle décrit le mieux votre logement ?</h1>
            <div className="pick-grid">
              {PTYPES.map(p => (
                <button
                  key={p.k}
                  className={'pick' + (d.ptype === p.k ? ' on' : '')}
                  aria-pressed={d.ptype === p.k}
                  onClick={() => setD({ ...d, ptype: p.k })}
                >
                  <p.i size={30} strokeWidth={1.5} />
                  <b>{p.k}</b>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h1>Quel type de logement sera à la disposition des voyageurs ?</h1>
            {(
              [
                [
                  'entire',
                  'Un logement entier',
                  'Les voyageurs disposent du logement dans son intégralité.',
                  HomeIcon,
                ],
                [
                  'room',
                  'Une chambre',
                  'Les voyageurs ont leur propre chambre et partagent les espaces communs.',
                  BedDouble,
                ],
              ] as const
            ).map(([k, t, s, I]) => (
              <button
                key={k}
                className={'pick wide' + (d.privacy === k ? ' on' : '')}
                aria-pressed={d.privacy === k}
                onClick={() => setD({ ...d, privacy: k })}
              >
                <div>
                  <b>{t}</b>
                  <div className="muted small">{s}</div>
                </div>
                <I size={30} />
              </button>
            ))}
          </>
        )}
        {step === 2 && (
          <>
            <h1>Où est situé votre logement ?</h1>
            <p className="muted">
              Votre adresse n'est communiquée aux voyageurs qu'après leur réservation.
            </p>
            <label className="field">
              Ville
              <select
                className="input"
                value={d.city}
                onChange={e => setD({ ...d, city: e.target.value })}
              >
                {Object.keys(CITIES).map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Quartier / commune
              <input
                className="input"
                value={d.area}
                onChange={e => setD({ ...d, area: e.target.value })}
                placeholder="Ex. Golf, Bel-Air, Kampemba…"
                list="quartiers"
              />
              <datalist id="quartiers">
                {QUARTIERS.filter(x => x[3] === d.city).map(([q]) => (
                  <option key={q} value={q} />
                ))}
              </datalist>
            </label>
            <label className="field">
              Adresse ou point de repère
              <input
                className="input"
                value={d.address}
                onChange={e => setD({ ...d, address: e.target.value })}
                placeholder="Ex. Avenue …, près de …"
              />
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <h1>Donnez les informations principales</h1>
            <Counter
              label="Voyageurs"
              value={d.guests}
              min={1}
              onChange={v => setD({ ...d, guests: v })}
            />
            <Counter
              label="Chambres"
              value={d.bedrooms}
              min={0}
              onChange={v => setD({ ...d, bedrooms: v })}
            />
            <Counter label="Lits" value={d.beds} min={1} onChange={v => setD({ ...d, beds: v })} />
            <Counter
              label="Salles de bain"
              value={d.baths}
              min={1}
              onChange={v => setD({ ...d, baths: v })}
            />
          </>
        )}
        {step === 4 && (
          <>
            <h1>Indiquez aux voyageurs quels sont les équipements de votre logement</h1>
            <div className="pick-grid">
              {Object.entries(AMENITIES).map(([k, l]) => (
                <button
                  key={k}
                  className={'pick sm' + (d.amenities.includes(k) ? ' on' : '')}
                  aria-pressed={d.amenities.includes(k)}
                  onClick={() => tog(k)}
                >
                  {d.amenities.includes(k) && <Check size={16} />}
                  <b>{l}</b>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <h1>Ajoutez quelques photos de votre logement</h1>
            <p className="muted">
              Jusqu'à {MAX_PHOTOS} photos, réduites automatiquement et enregistrées dans ce
              navigateur. Sans photo, des illustrations sont affichées.
            </p>
            <label className="upload">
              <Upload size={30} />
              <b>
                {importing
                  ? 'Import en cours…'
                  : d.photos.length
                    ? 'Ajouter des photos'
                    : 'Importer des photos'}
              </b>
              <span className="muted small">
                {d.photos.length}/{MAX_PHOTOS}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                disabled={importing || d.photos.length >= MAX_PHOTOS}
                onChange={e => {
                  importPhotos(Array.from(e.target.files ?? []))
                  e.target.value = ''
                }}
              />
            </label>
            <div className="photo-grid">
              {d.photos.length
                ? d.photos.map((p, i) => <img key={i} src={p} alt={`Photo ${i + 1}`} />)
                : [0, 1, 2, 3, 4].map(v => (
                    <div key={v}>
                      <Photo seed={d.seed} v={v} />
                    </div>
                  ))}
            </div>
            {d.photos.length ? (
              <button className="link" onClick={() => setD({ ...d, photos: [] })}>
                Retirer les photos
              </button>
            ) : (
              <button className="link" onClick={() => setD({ ...d, seed: d.seed + 1 })}>
                Générer d'autres illustrations
              </button>
            )}
          </>
        )}
        {step === 6 && (
          <>
            <h1>Donnez un titre à votre annonce</h1>
            <p className="muted">Les titres courts sont les plus efficaces.</p>
            <textarea
              className="input big-text"
              rows={3}
              maxLength={50}
              value={d.title}
              onChange={e => setD({ ...d, title: e.target.value })}
              aria-label="Titre"
            />
            <div className="muted small">{d.title.length}/50 (5 minimum)</div>
          </>
        )}
        {step === 7 && (
          <>
            <h1>Rédigez votre description</h1>
            <p className="muted">Racontez ce qui rend votre logement unique.</p>
            <textarea
              className="input"
              rows={8}
              maxLength={500}
              value={d.description}
              onChange={e => setD({ ...d, description: e.target.value })}
              aria-label="Description"
            />
            <div className="muted small">{d.description.length}/500 (20 minimum)</div>
          </>
        )}
        {step === 8 && (
          <>
            <h1>À présent, fixez votre prix</h1>
            <p className="muted">Vous pourrez le modifier à tout moment.</p>
            <div className="price-input">
              <span>$</span>
              <input
                type="number"
                min={10}
                value={d.price || ''}
                onChange={e => setD({ ...d, price: Math.max(0, Math.round(+e.target.value)) || 0 })}
                aria-label="Prix par nuit en dollars"
              />
            </div>
            <p className="center">
              Prix voyageur avant taxes : <b>{money(Math.round(d.price * (1 + GUEST_FEE)))}</b> ·
              Vous gagnez <b>{money(Math.round(d.price * (1 - HOST_FEE)))}</b>
            </p>
            {d.price < 10 && <p className="center err small">Prix minimum : 10 $ par nuit.</p>}
          </>
        )}
        {step === 9 && (
          <>
            <h1>Réglages de réservation</h1>
            <label className="toggle-row">
              <div>
                <b>Réservation instantanée</b>
                <div className="muted small">
                  Les voyageurs réservent sans attendre votre accord.
                </div>
              </div>
              <input
                type="checkbox"
                className="switch"
                checked={d.instant}
                onChange={e => setD({ ...d, instant: e.target.checked })}
              />
            </label>
            <label className="field">
              Conditions d'annulation
              <select
                className="input"
                value={d.cancellation}
                onChange={e =>
                  setD({ ...d, cancellation: e.target.value as Listing['cancellation'] })
                }
              >
                <option value="flexible">Flexibles (24 h)</option>
                <option value="moderate">Modérées (5 jours)</option>
                <option value="strict">Strictes (7 jours, 50 %)</option>
              </select>
            </label>
            <Counter
              label="Séjour minimum (nuits)"
              value={d.minNights}
              min={1}
              max={30}
              onChange={v => setD({ ...d, minNights: v })}
            />
          </>
        )}
        {step === 10 && (
          <>
            <h1>Vérifiez votre annonce</h1>
            <div className="review-card">
              <div className="rc-img">
                <ListingPhoto l={d} />
              </div>
              <div>
                <b>{d.title}</b>
                <div className="muted">
                  {d.area}, {d.city}
                </div>
                <div>
                  <b>{money(d.price)}</b> par nuit
                </div>
                <div className="small muted">
                  {d.guests} voyageurs · {d.bedrooms} chambre{d.bedrooms > 1 ? 's' : ''} ·{' '}
                  {d.amenities.length} équipements ·{' '}
                  {d.photos.length
                    ? `${d.photos.length} photo${d.photos.length > 1 ? 's' : ''}`
                    : 'illustrations'}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <div className="wiz-foot">
        <div className="wiz-progress">
          <i style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <div className="wrap row between">
          <button
            className="link underline"
            onClick={() =>
              step ? setStep(step - 1) : nav(existing ? '/hosting/listings' : '/host')
            }
          >
            {step ? 'Retour' : 'Quitter'}
          </button>
          {step < steps.length - 1 ? (
            <button className="btn dark" disabled={!can} onClick={() => setStep(step + 1)}>
              Suivant
            </button>
          ) : (
            <button className="btn" onClick={publish}>
              {existing ? 'Enregistrer' : "Publier l'annonce"}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

/* ---------- Tableau de bord hôte ---------- */
export function HostToday() {
  const { me, hostBookings, myListings, listing, money, set, notify } = useStore()
  const [tab, setTab] = useState<'today' | 'current' | 'upcoming' | 'pending' | 'all'>('upcoming')
  if (!me)
    return (
      <main className="wrap">
        <Empty title="Connectez-vous pour accéder à l'espace hôte" />
      </main>
    )
  if (!myListings.length)
    return (
      <main className="wrap">
        <Empty title="Vous n'avez pas encore d'annonce">
          <Link to="/host/new" className="btn">
            Créer une annonce
          </Link>
        </Empty>
      </main>
    )
  const today = todayISO()
  const f = {
    today: hostBookings.filter(b => b.start === today && b.status === 'confirmed'),
    current: hostBookings.filter(
      b => b.start <= today && b.end > today && b.status === 'confirmed',
    ),
    upcoming: hostBookings.filter(b => b.start > today && b.status === 'confirmed'),
    pending: hostBookings.filter(b => b.status === 'pending'),
    all: hostBookings,
  }
  const earned = hostBookings.filter(b => b.status === 'confirmed').reduce((t, b) => t + b.total, 0)
  const act = (b: Booking, ok: boolean) => {
    set(s => ({
      hostBookings: s.hostBookings.map(x =>
        x.id === b.id ? { ...x, status: ok ? 'confirmed' : 'cancelled' } : x,
      ),
    }))
    notify(ok ? 'Réservation acceptée' : 'Demande refusée')
  }
  return (
    <main className="wrap">
      <h1>Bon retour, {me.name}</h1>
      <div className="kpis">
        <div>
          <TrendingUp />
          <b>{money(Math.round(earned * (1 - HOST_FEE)))}</b>
          <span className="muted small">
            Revenus prévus (après frais hôte de {HOST_FEE * 100} %)
          </span>
        </div>
        <div>
          <CalendarDays />
          <b>{f.upcoming.length + f.current.length}</b>
          <span className="muted small">Réservations à venir</span>
        </div>
        <div>
          <Star />
          <b>{myListings.length}</b>
          <span className="muted small">
            Annonce{myListings.length > 1 ? 's' : ''} publiée{myListings.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>
      <h2>Vos réservations</h2>
      <div className="chips">
        {(
          [
            ['today', "Arrivent aujourd'hui"],
            ['current', 'Actuellement sur place'],
            ['upcoming', 'À venir'],
            ['pending', 'Demandes en attente'],
            ['all', 'Toutes'],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            className={'chip' + (tab === k ? ' on' : '')}
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
          >
            {l} ({f[k].length})
          </button>
        ))}
      </div>
      <div className="res-list">
        {!f[tab].length && (
          <div className="empty small">
            <p className="muted">Aucune réservation dans cette catégorie.</p>
          </div>
        )}
        {f[tab].map(b => {
          const l = listing(b.listingId)
          const n = nightsBetween(b.start, b.end)
          return (
            <div key={b.id} className="res-card">
              <div>
                <span className={'status ' + b.status}>
                  {{ confirmed: 'Confirmée', pending: 'Demande', cancelled: 'Annulée' }[b.status]}
                </span>
                <h3>{b.guestName}</h3>
                <div className="muted small">
                  {fmtDate(b.start)} – {fmtDate(b.end)} · {n} nuit{n > 1 ? 's' : ''} · {b.guests}{' '}
                  voyageur{b.guests > 1 ? 's' : ''}
                </div>
                <div className="small">{l?.title}</div>
                {b.message && <p className="small quote">« {b.message} »</p>}
              </div>
              <div className="res-right">
                <b>{money(b.total)}</b>
                {b.status === 'pending' && (
                  <div className="row gap">
                    <button className="outline-btn" onClick={() => act(b, false)}>
                      Refuser
                    </button>
                    <button className="btn" onClick={() => act(b, true)}>
                      Accepter
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}

export function HostListings() {
  const { myListings, money, me } = useStore()
  if (!me)
    return (
      <main className="wrap">
        <Empty title="Connectez-vous pour voir vos annonces" />
      </main>
    )
  return (
    <main className="wrap">
      <div className="row between">
        <h1>Vos annonces</h1>
        <Link to="/host/new" className="round big" aria-label="Créer une annonce">
          <Plus />
        </Link>
      </div>
      {!myListings.length && (
        <Empty title="Aucune annonce">
          <Link to="/host/new" className="btn">
            Créer une annonce
          </Link>
        </Empty>
      )}
      <div className="grid g3">
        {myListings.map(l => (
          <div key={l.id} className="card">
            <Link to={`/rooms/${l.id}`} className="card-img">
              <ListingPhoto l={l} />
              <span className="badge">Publiée</span>
            </Link>
            <div className="row between">
              <b>{l.title}</b>
              <Link
                to={`/host/edit/${l.id}`}
                className="icon-btn"
                aria-label={`Modifier ${l.title}`}
              >
                <Pencil size={16} />
              </Link>
            </div>
            <div className="muted small">
              {l.area}, {l.city} · {money(l.price)} / nuit
            </div>
            <Link to={`/hosting/calendar?l=${l.id}`} className="underline small">
              Calendrier
            </Link>
          </div>
        ))}
      </div>
    </main>
  )
}

export function HostCalendar() {
  const { myListings, hostBookings, blocked, prices, set, money, notify, me } = useStore()
  const [qs] = useSearchParams()
  const [lid, setLid] = useState(qs.get('l') ?? myListings[0]?.id)
  const [offset, setOffset] = useState(0)
  const [a, setA] = useState<string>()
  const [b, setB] = useState<string>()
  const [price, setPrice] = useState('')
  if (!me)
    return (
      <main className="wrap">
        <Empty title="Connectez-vous" />
      </main>
    )
  const l = myListings.find(x => x.id === lid) ?? myListings[0]
  if (!l)
    return (
      <main className="wrap">
        <Empty title="Créez d'abord une annonce">
          <Link to="/host/new" className="btn">
            Créer une annonce
          </Link>
        </Empty>
      </main>
    )
  const today = todayISO()
  const bk = new Map<string, Booking>()
  hostBookings
    .filter(x => x.listingId === l.id && x.status !== 'cancelled')
    .forEach(x => dateRange(x.start, x.end).forEach(d => bk.set(d, x)))
  const bl = new Set(blocked[l.id] ?? [])
  const pr = prices[l.id] ?? {}
  const d0 = monthStart(offset)
  const pad = (d0.getDay() + 6) % 7,
    days = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate()
  // Nuits sélectionnées, de a à b inclus (hors nuits déjà réservées)
  const sel = (a ? (b ? dateRange(a, addDays(b, 1)) : [a]) : []).filter(d => !bk.has(d))
  const click = (d: string) => {
    if (!a || b || d < a) {
      setA(d)
      setB(undefined)
    } else setB(d)
  }
  const apply = (kind: 'block' | 'open' | 'price') => {
    if (kind === 'price')
      set(s => ({
        prices: {
          ...s.prices,
          [l.id]: { ...(s.prices[l.id] ?? {}), ...Object.fromEntries(sel.map(d => [d, +price])) },
        },
      }))
    else
      set(s => ({
        blocked: {
          ...s.blocked,
          [l.id]:
            kind === 'block'
              ? Array.from(new Set([...(s.blocked[l.id] ?? []), ...sel]))
              : (s.blocked[l.id] ?? []).filter(d => !sel.includes(d)),
        },
      }))
    notify('Calendrier mis à jour')
    setA(undefined)
    setB(undefined)
    setPrice('')
  }
  return (
    <main className="host-cal">
      <section className="wrap">
        <div className="row between wrap-row">
          <select
            className="input"
            style={{ maxWidth: 320 }}
            value={l.id}
            onChange={e => {
              setLid(e.target.value)
              setA(undefined)
              setB(undefined)
            }}
            aria-label="Annonce"
          >
            {myListings.map(x => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
          <div className="row gap">
            <button
              className="icon-btn"
              onClick={() => setOffset(o => o - 1)}
              disabled={!offset}
              aria-label="Mois précédent"
            >
              <ChevronLeft />
            </button>
            <b className="cap">
              {d0.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </b>
            <button
              className="icon-btn"
              onClick={() => setOffset(o => o + 1)}
              aria-label="Mois suivant"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="hc-grid">
          {['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'].map(x => (
            <div key={x} className="hc-dow" aria-hidden="true">
              {x}
            </div>
          ))}
          {Array.from({ length: pad }, (_, i) => (
            <div key={'p' + i} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const d = iso(new Date(d0.getFullYear(), d0.getMonth(), i + 1))
            const res = bk.get(d)
            const past = d < today
            return (
              <button
                key={d}
                disabled={past}
                aria-pressed={sel.includes(d)}
                aria-label={
                  fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }) +
                  (res
                    ? `, réservé par ${res.guestName}`
                    : bl.has(d)
                      ? ', bloqué'
                      : `, ${money(pr[d] ?? l.price)}`)
                }
                className={
                  'hc-day' +
                  (bl.has(d) ? ' blocked' : '') +
                  (sel.includes(d) ? ' sel' : '') +
                  (res ? ' booked' : '')
                }
                onClick={() => click(d)}
              >
                <span aria-hidden="true">{i + 1}</span>
                {res ? (
                  <em aria-hidden="true">{res.guestName}</em>
                ) : (
                  <small aria-hidden="true">{bl.has(d) ? 'Bloqué' : money(pr[d] ?? l.price)}</small>
                )}
              </button>
            )
          })}
        </div>
      </section>
      <aside className="hc-side">
        {sel.length ? (
          <>
            <h3>
              {fmtDate(sel[0])}
              {sel.length > 1 && ` – ${fmtDate(sel[sel.length - 1])}`}
            </h3>
            <p className="muted small">
              {sel.length} nuit{sel.length > 1 ? 's' : ''} sélectionnée{sel.length > 1 ? 's' : ''}
            </p>
            <div className="row gap">
              <button className="outline-btn" onClick={() => apply('open')}>
                Ouvrir
              </button>
              <button className="btn dark" onClick={() => apply('block')}>
                Bloquer
              </button>
            </div>
            <label className="field">
              Prix par nuit ($)
              <input
                className="input"
                type="number"
                min={10}
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder={String(l.price)}
              />
            </label>
            <button className="btn" disabled={!(+price >= 10)} onClick={() => apply('price')}>
              Appliquer le prix
            </button>
            <button
              className="link"
              onClick={() => {
                setA(undefined)
                setB(undefined)
              }}
            >
              Annuler la sélection
            </button>
          </>
        ) : (
          <>
            <h3>Réglages</h3>
            <p>
              <b>Prix de base :</b> {money(l.price)} / nuit
            </p>
            <p>
              <b>Séjour minimum :</b> {l.minNights} nuit{l.minNights > 1 ? 's' : ''}
            </p>
            <p className="muted small">
              Sélectionnez une date, puis une deuxième pour choisir une période. Vous pouvez la
              bloquer ou changer son prix.
            </p>
            <Link to={`/host/edit/${l.id}`} className="outline-btn">
              Modifier l'annonce
            </Link>
          </>
        )}
      </aside>
    </main>
  )
}
