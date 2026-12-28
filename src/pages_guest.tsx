import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Hotel, Flag, Briefcase, Leaf, Flame, Building2, Waves, Castle, Sailboat,  Gem,  BedDouble, CalendarRange, SlidersHorizontal, Star, Share, Heart, Award, DoorOpen, CalendarX, MapPin, ChevronLeft, Grid3x3, Map as MapIcon, List, Zap, ShieldCheck, Wifi, Check, Key, MessageSquare } from 'lucide-react'
import { CATEGORIES, AMENITIES, QUARTIERS, iso, type Listing } from './data'
import { useStore, hostOf, ratingLabel, nightsBetween, fmtDate, priceBreakdown, dateRange, type Booking } from './store'
import { Photo, Avatar } from './Photo'
import { ListingCard, MapView, Modal, Calendar, Counter, Heart_, Stars } from './ui'

const CAT_ICONS: Record<string, typeof Flame> = { hotels: Hotel, tendance: Flame, centre: Building2, piscine: Waves, villas: Castle, golf: Flag, lac: Sailboat, affaires: Briefcase, design: Gem, nature: Leaf, chambres: BedDouble, long: CalendarRange }

export function CategoryBar({ value, onChange, onFilters, count }: { value: string; onChange: (c: string) => void; onFilters?: () => void; count?: number }) {
  return (
    <div className="catbar wrap">
      <div className="cats">
        {CATEGORIES.map(c => { const I = CAT_ICONS[c.id]; return (
          <button key={c.id} className={'cat' + (value === c.id ? ' on' : '')} onClick={() => onChange(value === c.id ? '' : c.id)}><I size={24} strokeWidth={1.6} /><span>{c.label}</span></button>
        ) })}
      </div>
      {onFilters && <button className="outline-btn" onClick={onFilters}><SlidersHorizontal size={16} /> Filtres{count ? <span className="count">{count}</span> : null}</button>}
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
        {!cat && <div className="promo">
          <div className="promo-img"><Photo seed={3} v={4} /></div>
          <div className="promo-text">
            <h1>Des séjours qui ressemblent à chez vous, à Lubumbashi et Kolwezi</h1>
            <p>Grands hôtels, maisons, villas et chambres, du Golf au lac Kipopo jusqu'à Kolwezi.</p>
            <div className="row gap wrap-row"><Link to="/s?q=Lubumbashi" className="btn">Explorer Lubumbashi</Link><Link to="/s?q=Kolwezi" className="btn dark">Explorer Kolwezi</Link></div>
          </div>
        </div>}
        {!cat && <><h2 className="section-title">Grands hôtels de Lubumbashi et Kolwezi</h2>
          <p className="muted small">Informations publiques, prix indicatifs à confirmer. Illustrations en attendant les photos officielles.</p>
          <div className="hscroll">{hotels.map(l => <div key={l.id} className="hs-item"><ListingCard l={l} /></div>)}</div>
          <h2 className="section-title">Tous les logements</h2></>}
        <div className="grid">{items.map(l => <ListingCard key={l.id} l={l} />)}</div>
        {!items.length && <Empty title="Aucun logement dans cette catégorie" />}
      </section>
      <section className="wrap inspire">
        <h2 className="section-title">Explorer par quartier</h2>
        <div className="tags">{QUARTIERS.map(([c, , , v]) => <Link key={v + c} to={`/s?q=${encodeURIComponent(c)}`}><b>{c}</b><span className="muted small">{v} · {allListings.filter(l => l.area === c && l.city === v).length} logements</span></Link>)}</div>
      </section>
    </main>
  )
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="empty"><h3>{title}</h3>{children}</div>
}

/* ---------- Recherche ---------- */
type F = { min: number; max: number; types: string[]; bedrooms: number; beds: number; baths: number; amen: string[]; instant: boolean; superhost: boolean; fav: boolean }
const F0: F = { min: 0, max: 400, types: [], bedrooms: 0, beds: 0, baths: 0, amen: [], instant: false, superhost: false, fav: false }

export function SearchPage() {
  const { allListings, money, blocked } = useStore()
  const [p, setP] = useSearchParams()
  const [cat, setCat] = useState('')
  const [f, setF] = useState<F>(F0)
  const [draft, setDraft] = useState<F>(F0)
  const [open, setOpen] = useState(p.get('filters') === '1')
  const [hover, setHover] = useState<string | null>(null)
  const [mobileMap, setMobileMap] = useState(false)
  const [sort, setSort] = useState('pertinence')
  const q = (p.get('q') ?? '').toLowerCase(), din = p.get('in'), dout = p.get('out')
  const guests = +(p.get('adults') ?? 0) + +(p.get('children') ?? 0)
  const nights = din && dout ? dateRange(din, dout) : []
  const match = (l: Listing, ff: F) =>
    (!q || `${l.city} ${l.area} ${l.country} ${l.title}`.toLowerCase().includes(q)) && (!cat || l.category === cat) && l.guests >= guests &&
    l.price >= ff.min && (ff.max >= 400 || l.price <= ff.max) && (!ff.types.length || ff.types.includes(l.type === 'Chambre privée' ? 'room' : 'entire')) &&
    l.bedrooms >= ff.bedrooms && l.beds >= ff.beds && l.baths >= ff.baths && ff.amen.every(a => l.amenities.includes(a)) &&
    (!ff.instant || l.instant) && (!ff.superhost || hostOf(l.hostId)?.superhost) && (!ff.fav || l.guestFav) &&
    !nights.some(d => l.booked.includes(d) || (blocked[l.id] ?? []).includes(d))
  const items = useMemo(() => {
    const r = allListings.filter(l => match(l, f))
    if (sort === 'prix-asc') r.sort((a, b) => a.price - b.price)
    if (sort === 'prix-desc') r.sort((a, b) => b.price - a.price)
    if (sort === 'note') r.sort((a, b) => b.rating - a.rating)
    return r
  }, [allListings, f, q, cat, guests, din, dout, sort, blocked]) // eslint-disable-line
  const draftCount = allListings.filter(l => match(l, draft)).length
  const nf = Object.entries(f).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(F0[k as keyof F])).length
  const prices = allListings.map(l => l.price)
  const hist = Array.from({ length: 24 }, (_, i) => prices.filter(x => x >= i * 17 && x < (i + 1) * 17).length)
  const n = nights.length
  return (
    <main>
      <CategoryBar value={cat} onChange={setCat} onFilters={() => { setDraft(f); setOpen(true) }} count={nf} />
      <div className={'search-layout' + (mobileMap ? ' show-map' : '')}>
        <section className="results">
          <div className="row between wrap-row" style={{ marginBottom: 16 }}>
            <div className="strong">{items.length > 0 ? `${items.length} logement${items.length > 1 ? 's' : ''}` : 'Aucun résultat'}{q && ` · ${p.get('q')}`}{n ? ` · ${n} nuit${n > 1 ? 's' : ''}` : ''}</div>
            <label className="row gap small">Trier
              <select value={sort} onChange={e => setSort(e.target.value)} className="select"><option value="pertinence">Pertinence</option><option value="prix-asc">Prix croissant</option><option value="prix-desc">Prix décroissant</option><option value="note">Meilleures notes</option></select>
            </label>
          </div>
          <div className="grid g3">{items.map(l => <ListingCard key={l.id} l={l} onHover={setHover} dates={n ? `${money(priceBreakdown(l, din!, dout!).total)} au total` : undefined} />)}</div>
          {!items.length && <Empty title="Aucun logement ne correspond"><p className="muted">Essayez de modifier les dates, d'élargir la zone ou de retirer des filtres.</p><button className="outline-btn" onClick={() => { setF(F0); setCat(''); setP({}) }}>Tout réinitialiser</button></Empty>}
        </section>
        <aside className="map-col"><MapView items={items} active={hover} /></aside>
      </div>
      <button className="float-toggle" onClick={() => setMobileMap(m => !m)}>{mobileMap ? <><List size={16} /> Liste</> : <><MapIcon size={16} /> Carte</>}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Filtres" wide footer={<><button className="link" onClick={() => setDraft(F0)}>Tout effacer</button><button className="btn" onClick={() => { setF(draft); setOpen(false); p.delete('filters'); setP(p) }}>Afficher {draftCount} logements</button></>}>
        <h3>Type de logement</h3>
        <div className="seg">{[['', 'Tous types'], ['room', 'Chambre'], ['entire', 'Logement entier']].map(([k, l]) => <button key={k} className={(k ? draft.types.includes(k) && draft.types.length === 1 : !draft.types.length) ? 'on' : ''} onClick={() => setDraft({ ...draft, types: k ? [k] : [] })}>{l}</button>)}</div>
        <hr />
        <h3>Fourchette de prix</h3><p className="muted small">Prix par nuit, frais et taxes non compris</p>
        <div className="hist">{hist.map((h, i) => <i key={i} style={{ height: 6 + h * 12, opacity: i * 17 >= draft.min && (draft.max >= 400 || i * 17 <= draft.max) ? 1 : 0.3 }} />)}</div>
        <div className="row gap">
          <label className="field grow">Minimum<input type="range" min={0} max={400} step={5} value={draft.min} onChange={e => setDraft({ ...draft, min: Math.min(+e.target.value, draft.max - 5) })} /><b>{money(draft.min)}</b></label>
          <label className="field grow">Maximum<input type="range" min={0} max={400} step={5} value={draft.max} onChange={e => setDraft({ ...draft, max: Math.max(+e.target.value, draft.min + 5) })} /><b>{money(draft.max)}{draft.max >= 400 ? '+' : ''}</b></label>
        </div>
        <hr />
        <h3>Chambres et lits</h3>
        {([['bedrooms', 'Chambres'], ['beds', 'Lits'], ['baths', 'Salles de bain']] as const).map(([k, l]) => <div key={k} className="row between" style={{ margin: '10px 0' }}><span>{l}</span><div className="chips">{[0, 1, 2, 3, 4, 5].map(v => <button key={v} className={'chip' + (draft[k] === v ? ' on' : '')} onClick={() => setDraft({ ...draft, [k]: v })}>{v ? v + '+' : 'Tous'}</button>)}</div></div>)}
        <hr />
        <h3>Équipements</h3>
        <div className="chips">{Object.entries(AMENITIES).slice(0, 14).map(([k, l]) => <button key={k} className={'chip' + (draft.amen.includes(k) ? ' on' : '')} onClick={() => setDraft({ ...draft, amen: draft.amen.includes(k) ? draft.amen.filter(x => x !== k) : [...draft.amen, k] })}>{l}</button>)}</div>
        <hr />
        <h3>Options de réservation</h3>
        {([['instant', 'Réservation instantanée', 'Réservez sans attendre l\'approbation de l\'hôte'], ['superhost', 'Super-hôtes uniquement', 'Des hôtes reconnus pour leur accueil'], ['fav', 'Coups de cœur voyageurs', 'Les logements les mieux notés']] as const).map(([k, l, s]) => (
          <label key={k} className="toggle-row"><div><div>{l}</div><div className="muted small">{s}</div></div><input type="checkbox" className="switch" checked={draft[k]} onChange={e => setDraft({ ...draft, [k]: e.target.checked })} /></label>
        ))}
      </Modal>
    </main>
  )
}

/* ---------- Fiche logement ---------- */
export function Room() {
  const { id = '' } = useParams()
  const { listing, money, reviewsFor, requireAuth, set, me, blocked, prices, notify, threads } = useStore()
  const l = listing(id)
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const [start, setStart] = useState<string | undefined>(sp.get('in') ?? undefined)
  const [end, setEnd] = useState<string | undefined>(sp.get('out') ?? undefined)
  const [guests, setGuests] = useState(Math.max(1, +(sp.get('adults') ?? 1)))
  const [gallery, setGallery] = useState(false)
  const [allAmen, setAllAmen] = useState(false)
  const [allRev, setAllRev] = useState(false)
  const [contact, setContact] = useState(false)
  const [msg, setMsg] = useState('')
  const [calOpen, setCalOpen] = useState(false)
  if (!l) return <NotFound />
  const host = hostOf(l.hostId)
  const hostName = host?.name ?? me?.name ?? 'Vous'
  const reviews = reviewsFor(l.id)
  const avg = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : l.rating
  const disabled = [...l.booked, ...(blocked[l.id] ?? [])]
  const pb = start && end ? priceBreakdown(l, start, end, prices[l.id]) : null
  const tooShort = pb && pb.n < l.minNights
  const reserve = () => {
    if (!start || !end) { setCalOpen(true); return }
    nav(`/book/${l.id}?in=${start}&out=${end}&guests=${guests}`)
  }
  const sendMsg = () => requireAuth(() => {
    const existing = threads.find(t => t.listingId === l.id)
    const m = { from: 'me', text: msg, t: Date.now() }
    const reply = { from: l.hostId, text: `Bonjour ! Merci pour votre message. Le logement est ${start ? 'disponible à ces dates' : 'souvent disponible'}, n'hésitez pas si vous avez d'autres questions.`, t: Date.now() + 60000 }
    set(s => ({ threads: existing ? s.threads.map(t => t.id === existing.id ? { ...t, messages: [...t.messages, m, reply], unread: true } : t) : [{ id: 't' + Date.now(), listingId: l.id, withId: l.hostId, withName: hostName, messages: [m, reply], unread: true }, ...s.threads] }))
    setContact(false); setMsg(''); notify('Message envoyé à ' + hostName)
  })
  const amen = l.amenities.map(a => AMENITIES[a]).filter(Boolean)
  const cats = ['Propreté', 'Précision', 'Arrivée', 'Communication', 'Emplacement', 'Qualité-prix']
  return (
    <main className="wrap narrow room">
      <div className="row between wrap-row">
        <h1 className="room-title">{l.title}</h1>
        <div className="row gap">
          <button className="link row gap" onClick={() => { navigator.clipboard?.writeText(location.href).catch(() => {}); notify('Lien copié') }}><Share size={16} /> Partager</button>
          <span className="row gap"><Heart_ id={l.id} onDark={false} /> Enregistrer</span>
        </div>
      </div>
      <div className="gallery" onClick={() => setGallery(true)}>
        {[0, 1, 2, 3, 4].map(v => <div key={v} className={'g' + v}><Photo seed={l.seed} v={v} /></div>)}
        <button className="show-all"><Grid3x3 size={16} /> Afficher toutes les photos</button>
      </div>
      <div className="room-cols">
        <div className="room-main">
          <h2>{l.hotel ? `Hôtel${l.hotel.stars ? ` ${l.hotel.stars} étoiles` : ''}${l.hotel.rooms ? ` · ${l.hotel.rooms} chambres` : ''}` : l.type} · {l.area}, {l.city}, {l.country}</h2>
          {l.hotel && <div className="notice">Informations publiques ({l.hotel.source}). Prix « à partir de » estimé, à confirmer avec l'hôtel. Les illustrations seront remplacées par les photos officielles avec l'accord de l'établissement.</div>}
          {!l.hotel && <div>{l.guests} voyageurs · {l.bedrooms} chambre{l.bedrooms > 1 ? 's' : ''} · {l.beds} lit{l.beds > 1 ? 's' : ''} · {l.baths} salle{l.baths > 1 ? 's' : ''} de bain</div>}
          {l.guestFav ? <div className="fav-box"><Award size={28} /><div><b>Coup de cœur voyageurs</b><div className="muted small">L'un des logements préférés sur AtlasBNB</div></div><div className="fav-score"><b>{ratingLabel(avg)}</b><Stars value={5} size={10} /></div><div className="fav-score"><b>{reviews.length}</b><span className="small">avis</span></div></div>
            : <div className="row gap" style={{ marginTop: 6 }}><Star size={14} fill="currentColor" /><b>{ratingLabel(avg)}</b> · <a href="#avis" className="underline">{reviews.length} avis</a></div>}
          <hr />
          <Link to={`/users/${l.hostId}`} className="row gap host-line"><Avatar name={hostName} seed={host?.seed ?? 4} size={44} /><div><b>Hôte : {hostName}</b><div className="muted small">{host?.superhost ? 'Super-hôte · ' : ''}{host && 2026 - host.joined > 0 ? `Hôte depuis ${2026 - host.joined} ans` : 'Nouveau sur AtlasBNB'}</div></div></Link>
          <hr />
          <div className="highlights">
            {l.instant && <div><Zap /><div><b>Réservation instantanée</b><div className="muted small">Réservez sans attendre la confirmation de l'hôte.</div></div></div>}
            {!l.hotel && <><div><DoorOpen /><div><b>Arrivée autonome</b><div className="muted small">Récupérez les clés auprès du gardien.</div></div></div>
            <div><MapPin /><div><b>Emplacement idéal</b><div className="muted small">95 % des voyageurs ont attribué 5 étoiles à l'emplacement.</div></div></div></>}
            <div><CalendarX /><div><b>Annulation {l.cancellation === 'flexible' ? 'gratuite jusqu\'à 24 h avant' : l.cancellation === 'moderate' ? 'gratuite jusqu\'à 5 jours avant' : 'partielle jusqu\'à 7 jours avant'}</b></div></div>
          </div>
          <hr />
          <p className="pre">{l.description}</p>
          <hr />
          <h2>Où vous dormirez</h2>
          <div className="sleep">{Array.from({ length: l.bedrooms }, (_, i) => <div key={i} className="sleep-card"><div className="sleep-img"><Photo seed={l.seed + i} v={2} /></div><b>Chambre {i + 1}</b><div className="muted small">{i === 0 ? '1 lit double' : '2 lits simples'}</div></div>)}</div>
          <hr />
          <h2>Ce que propose ce logement</h2>
          <div className="amen">{amen.slice(0, 10).map(a => <div key={a}><Check size={18} /> {a}</div>)}</div>
          {amen.length > 10 && <button className="outline-btn" onClick={() => setAllAmen(true)}>Afficher les {amen.length} équipements</button>}
          <hr />
          <h2>{pb ? `${pb.n} nuit${pb.n > 1 ? 's' : ''} à ${l.city}` : 'Sélectionnez la date d\'arrivée'}</h2>
          <div className="muted">{start && end ? `${fmtDate(start, { day: 'numeric', month: 'long', year: 'numeric' })} – ${fmtDate(end, { day: 'numeric', month: 'long', year: 'numeric' })}` : `Séjour minimum : ${l.minNights} nuit${l.minNights > 1 ? 's' : ''}`}</div>
          <Calendar start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b) }} disabled={disabled} />
        </div>
        <aside className="room-side">
          <div className="book-box">
            <div className="row between"><div><span className="price">{money(pb ? Math.round(pb.base / pb.n) : l.price)}</span> par nuit</div><span className="small"><Star size={12} fill="currentColor" /> {ratingLabel(avg)} · {reviews.length} avis</span></div>
            <div className="book-fields">
              <button onClick={() => setCalOpen(true)}><label>Arrivée</label>{start ? fmtDate(start, { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Ajouter'}</button>
              <button onClick={() => setCalOpen(true)}><label>Départ</label>{end ? fmtDate(end, { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Ajouter'}</button>
              <div className="full"><label>Voyageurs</label><Counter label={`${guests} voyageur${guests > 1 ? 's' : ''}`} sub={`Maximum ${l.guests}`} value={guests} min={1} max={l.guests} onChange={setGuests} /></div>
            </div>
            <button className="btn block big" onClick={reserve} disabled={!!tooShort}>{start && end ? (l.instant ? 'Réserver' : 'Demander à réserver') : 'Vérifier la disponibilité'}</button>
            {tooShort && <p className="err small">Séjour minimum de {l.minNights} nuits.</p>}
            {pb && !tooShort && <>
              <p className="center muted small">Aucun montant ne vous sera débité pour le moment</p>
              <div className="lines">
                <div><span className="underline">{money(Math.round(pb.base / pb.n))} x {pb.n} nuits</span><span>{money(pb.base)}</span></div>
                {pb.discount > 0 && <div className="good"><span>Réduction séjour long</span><span>-{money(pb.discount)}</span></div>}
                <div><span className="underline">Frais de ménage</span><span>{money(pb.cleaning)}</span></div>
                <div><span className="underline">Frais de service AtlasBNB</span><span>{money(pb.service)}</span></div>
                <hr /><div className="strong"><span>Total</span><span>{money(pb.total)}</span></div>
              </div>
            </>}
          </div>
          <button className="link center block" onClick={() => setContact(true)}><MessageSquare size={14} /> Contacter l'hôte</button>
        </aside>
      </div>
      <hr />
      <section id="avis">
        <h2><Star size={20} fill="currentColor" /> {ratingLabel(avg)} · {reviews.length} avis</h2>
        {reviews.length > 0 && <div className="rev-cats">{cats.map((c, i) => <div key={c}><span>{c}</span><b>{(Math.min(5, avg + (i % 3 - 1) * 0.05)).toFixed(1)}</b></div>)}</div>}
        {!reviews.length && <p className="muted">Pas encore d'avis sur AtlasBNB pour cet établissement.</p>}
        <div className="reviews">{reviews.slice(0, 6).map(r => <Rev key={r.id} r={r} />)}</div>
        {reviews.length > 6 && <button className="outline-btn" onClick={() => setAllRev(true)}>Afficher les {reviews.length} avis</button>}
      </section>
      <hr />
      <section><h2>Où se situe le logement</h2><div className="muted">{l.area}, {l.city}, {l.country}</div><div style={{ height: 380, marginTop: 16 }}><MapView items={[l]} /></div><p className="muted small">L'adresse exacte est communiquée après la réservation.</p></section>
      <hr />
      <section className="host-section">
        <h2>Faites connaissance avec votre hôte</h2>
        <div className="host-card-row">
          <Link to={`/users/${l.hostId}`} className="host-card"><Avatar name={hostName} seed={host?.seed ?? 4} size={90} /><h3>{hostName}</h3>{host?.superhost && <div className="small"><Award size={14} /> Super-hôte</div>}<div className="host-stats"><div><b>{reviews.length}</b><span>avis</span></div><div><b>{ratingLabel(avg)}</b><span>note</span></div></div></Link>
          <div><p>{host?.bio}</p>{!l.hotel && <p><b>Taux de réponse :</b> 100 %<br /><b>Délai de réponse :</b> moins d'une heure</p>}<button className="btn dark" onClick={() => setContact(true)}>Envoyer un message à l'hôte</button><p className="muted small row gap" style={{ marginTop: 16 }}><ShieldCheck size={16} /> Pour protéger votre paiement, ne transférez jamais d'argent en dehors d'AtlasBNB.</p></div>
        </div>
      </section>
      <hr />
      <section><h2>À savoir</h2><div className="know">
        <div><h3>Règlement intérieur</h3><p>Arrivée après {l.checkIn}<br />Départ avant {l.checkOut}<br />{l.guests} voyageurs maximum<br />Pas de fêtes</p></div>
        <div><h3>Sécurité et logement</h3><p>{l.amenities.includes('smoke') ? 'Détecteur de fumée' : 'Pas de détecteur de fumée'}<br />{l.amenities.includes('guard') ? 'Gardien sur place' : 'Pas de gardien'}<br />{l.amenities.includes('generator') ? 'Groupe électrogène en cas de coupure' : 'Pas de groupe électrogène'}</p></div>
        <div><h3>Conditions d'annulation</h3><p>{l.cancellation === 'flexible' ? 'Annulation gratuite jusqu\'à 24 h avant l\'arrivée.' : l.cancellation === 'moderate' ? 'Annulation gratuite jusqu\'à 5 jours avant l\'arrivée.' : 'Remboursement de 50 % jusqu\'à 7 jours avant l\'arrivée.'}</p><Link to="/help/annuler" className="underline">En savoir plus</Link></div>
      </div></section>

      <div className="mobile-book"><div><b>{money(l.price)}</b> nuit<div className="small underline">{start && end ? `${fmtDate(start)} – ${fmtDate(end)}` : 'Choisir des dates'}</div></div><button className="btn" onClick={reserve}>Réserver</button></div>

      {gallery && <div className="gallery-full"><button className="icon-btn" onClick={() => setGallery(false)}><ChevronLeft /> Retour</button><div className="gf-list">{[0, 1, 2, 3, 4, 1, 2, 3].map((v, i) => <div key={i} className={i % 3 === 0 ? 'big' : ''}><Photo seed={l.seed + (i > 4 ? 1 : 0)} v={v} /></div>)}</div></div>}
      <Modal open={allAmen} onClose={() => setAllAmen(false)} title="Ce que propose ce logement"><div className="amen col">{amen.map(a => <div key={a}><Check size={18} /> {a}</div>)}</div></Modal>
      <Modal open={allRev} onClose={() => setAllRev(false)} title={`${reviews.length} avis`} wide><div className="reviews one">{reviews.map(r => <Rev key={r.id} r={r} />)}</div></Modal>
      <Modal open={calOpen} onClose={() => setCalOpen(false)} title="Choisissez vos dates" wide footer={<><button className="link" onClick={() => { setStart(undefined); setEnd(undefined) }}>Effacer</button><button className="btn dark" onClick={() => setCalOpen(false)}>Fermer</button></>}>
        <Calendar start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b) }} disabled={disabled} prices={d => money(prices[l.id]?.[d] ?? l.price)} />
      </Modal>
      <Modal open={contact} onClose={() => setContact(false)} title={`Contacter ${hostName}`} footer={<button className="btn" disabled={!msg.trim()} onClick={sendMsg}>Envoyer le message</button>}>
        <p className="muted">Présentez-vous et dites à l'hôte ce qui vous amène.</p>
        <textarea className="input" rows={5} value={msg} onChange={e => setMsg(e.target.value)} placeholder={`Bonjour ${hostName}, je prévois de venir à ${l.city}…`} />
      </Modal>
    </main>
  )
}

function Rev({ r }: { r: { authorId: string; date: string; rating: number; text: string } }) {
  return <div className="review"><div className="row gap"><Avatar name={r.authorId} seed={r.authorId.length} /><div><b>{r.authorId}</b><div className="muted small">{r.date}</div></div></div><Stars value={r.rating} size={11} /><p>{r.text}</p></div>
}

/* ---------- Réservation et paiement ---------- */
export function Book() {
  const { id = '' } = useParams()
  const [sp] = useSearchParams()
  const { listing, money, me, requireAuth, set, prices, settings, notify } = useStore()
  const nav = useNavigate()
  const l = listing(id)
  const [start, end] = [sp.get('in')!, sp.get('out')!]
  const guests = +(sp.get('guests') ?? 1)
  const [pay, setPay] = useState<'card' | 'mobile'>('card')
  const [plan, setPlan] = useState<'full' | 'split'>('full')
  const [card, setCard] = useState({ num: settings.card ?? '', exp: '', cvc: '', zip: '' })
  const [phone, setPhone] = useState(me?.phone ?? '')
  const [op, setOp] = useState('M-Pesa')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!l || !start || !end) return <NotFound />
  const pb = priceBreakdown(l, start, end, prices[l.id])
  const valid = pay === 'card' ? card.num.replace(/\s/g, '').length >= 12 && card.exp.length >= 4 && card.cvc.length >= 3 : phone.length >= 9
  const confirm = () => requireAuth(() => {
    setBusy(true)
    setTimeout(() => {
      const b: Booking = { id: 'b' + Date.now(), listingId: l.id, start, end, guests, total: pb.total, status: l.instant ? 'confirmed' : 'pending', created: Date.now(), message }
      set(s => ({ bookings: [b, ...s.bookings], settings: { ...s.settings, card: pay === 'card' ? card.num : s.settings.card },
        threads: [{ id: 't' + Date.now(), listingId: l.id, withId: l.hostId, withName: hostOf(l.hostId)?.name ?? 'Hôte', unread: true, messages: [...(message ? [{ from: 'me', text: message, t: Date.now() }] : []), { from: l.hostId, text: l.instant ? `Votre réservation du ${fmtDate(start)} au ${fmtDate(end)} est confirmée. J'ai hâte de vous accueillir !` : 'Merci pour votre demande, je vous réponds très vite.', t: Date.now() + 1000 }] }, ...s.threads] }))
      notify(l.instant ? 'Réservation confirmée' : 'Demande envoyée à l\'hôte')
      nav(`/trips/${b.id}?new=1`)
    }, 900)
  })
  return (
    <main className="wrap narrow book">
      <div className="row gap"><button className="icon-btn" onClick={() => nav(-1)} aria-label="Retour"><ChevronLeft /></button><h1>{l.instant ? 'Confirmer et payer' : 'Demande de réservation'}</h1></div>
      <div className="book-cols">
        <div>
          <h2>Votre voyage</h2>
          <div className="row between"><div><b>Dates</b><div>{fmtDate(start, { day: 'numeric', month: 'long' })} – {fmtDate(end, { day: 'numeric', month: 'long' })}</div></div><Link className="underline strong" to={`/rooms/${l.id}?in=${start}&out=${end}`}>Modifier</Link></div>
          <div className="row between" style={{ marginTop: 16 }}><div><b>Voyageurs</b><div>{guests} voyageur{guests > 1 ? 's' : ''}</div></div></div>
          <hr />
          <h2>Choisissez quand payer</h2>
          <label className={'radio-card' + (plan === 'full' ? ' on' : '')}><input type="radio" checked={plan === 'full'} onChange={() => setPlan('full')} /><div><b>Payer {money(pb.total)} maintenant</b></div></label>
          <label className={'radio-card' + (plan === 'split' ? ' on' : '')}><input type="radio" checked={plan === 'split'} onChange={() => setPlan('split')} /><div><b>Payer une partie maintenant, le reste plus tard</b><div className="muted small">{money(Math.round(pb.total / 2))} aujourd'hui, {money(pb.total - Math.round(pb.total / 2))} le {fmtDate(start)}. Sans frais.</div></div></label>
          <hr />
          <h2>Payer avec</h2>
          <div className="seg"><button className={pay === 'card' ? 'on' : ''} onClick={() => setPay('card')}>Carte bancaire</button><button className={pay === 'mobile' ? 'on' : ''} onClick={() => setPay('mobile')}>Mobile money</button></div>
          {pay === 'card' ? <div className="form-grid">
            <input className="input span2" inputMode="numeric" placeholder="Numéro de carte" value={card.num} onChange={e => setCard({ ...card, num: e.target.value.replace(/[^\d ]/g, '').slice(0, 19) })} />
            <input className="input" placeholder="Expiration (MM/AA)" value={card.exp} onChange={e => setCard({ ...card, exp: e.target.value.slice(0, 5) })} />
            <input className="input" inputMode="numeric" placeholder="CVC" value={card.cvc} onChange={e => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
            <input className="input span2" placeholder="Code postal" value={card.zip} onChange={e => setCard({ ...card, zip: e.target.value })} />
          </div> : <div className="form-grid">
            <select className="input span2" value={op} onChange={e => setOp(e.target.value)}>{['M-Pesa', 'Orange Money', 'Airtel Money', 'Afrimoney'].map(o => <option key={o}>{o}</option>)}</select>
            <input className="input span2" inputMode="tel" placeholder="Numéro de téléphone (+243…)" value={phone} onChange={e => setPhone(e.target.value)} />
            <p className="muted small span2">Vous recevrez une demande de confirmation sur votre téléphone. (Simulation dans cet aperçu.)</p>
          </div>}
          <hr />
          <h2>Écrire à l'hôte</h2>
          <p className="muted">Dites à {hostOf(l.hostId)?.name ?? 'l\'hôte'} pourquoi vous voyagez et qui vous accompagne.</p>
          <textarea className="input" rows={4} value={message} onChange={e => setMessage(e.target.value)} />
          <hr />
          <h2>Conditions d'annulation</h2>
          <p>{l.cancellation === 'flexible' ? 'Annulation gratuite jusqu\'à 24 h avant l\'arrivée.' : l.cancellation === 'moderate' ? 'Annulation gratuite jusqu\'à 5 jours avant l\'arrivée.' : 'Remboursement de 50 % jusqu\'à 7 jours avant l\'arrivée.'} <Link to="/help/annuler" className="underline">En savoir plus</Link></p>
          <hr />
          {!me && <p className="muted">Vous devrez vous connecter pour finaliser.</p>}
          <p className="small muted">En sélectionnant le bouton ci-dessous, j'accepte le règlement intérieur de l'hôte et les conditions d'AtlasBNB.</p>
          <button className="btn big" disabled={!valid || busy} onClick={confirm}>{busy ? 'Traitement…' : l.instant ? 'Confirmer et payer' : 'Envoyer la demande'}</button>
          {!valid && <p className="muted small">Renseignez votre moyen de paiement pour continuer. (Paiement simulé, aucune carte n'est débitée.)</p>}
        </div>
        <aside><div className="book-box sticky">
          <div className="row gap"><div className="thumb"><Photo seed={l.seed} /></div><div><b>{l.title}</b><div className="muted small">{l.type}</div><div className="small"><Star size={12} fill="currentColor" /> {ratingLabel(l.rating)}</div></div></div>
          <hr />
          <h3>Détail du prix</h3>
          <div className="lines">
            <div><span>{money(Math.round(pb.base / pb.n))} x {pb.n} nuits</span><span>{money(pb.base)}</span></div>
            {pb.discount > 0 && <div className="good"><span>Réduction séjour long</span><span>-{money(pb.discount)}</span></div>}
            <div><span>Frais de ménage</span><span>{money(pb.cleaning)}</span></div>
            <div><span>Frais de service</span><span>{money(pb.service)}</span></div>
            <hr /><div className="strong"><span>Total (USD)</span><span>{money(pb.total)}</span></div>
          </div>
        </div></aside>
      </div>
    </main>
  )
}

/* ---------- Voyages ---------- */
export function Trips() {
  const { bookings, listing, me, setAuthOpen } = useStore()
  const today = iso(new Date())
  if (!me) return <main className="wrap"><h1>Voyages</h1><Empty title="Connectez-vous pour voir vos voyages"><button className="btn" onClick={() => setAuthOpen(true)}>Connexion</button></Empty></main>
  const up = bookings.filter(b => b.end >= today && b.status !== 'cancelled')
  const past = bookings.filter(b => b.end < today || b.status === 'cancelled')
  const T = ({ b }: { b: Booking }) => { const l = listing(b.listingId); if (!l) return null; return (
    <Link to={`/trips/${b.id}`} className="trip"><div className="trip-img"><Photo seed={l.seed} /></div><div><b>{l.city}</b><div className="muted small">{l.title}</div><div className="small">{fmtDate(b.start)} – {fmtDate(b.end, { day: 'numeric', month: 'short', year: 'numeric' })}</div><span className={'status ' + b.status}>{{ confirmed: 'Confirmée', pending: 'En attente de l\'hôte', cancelled: 'Annulée' }[b.status]}</span></div></Link>
  ) }
  return (
    <main className="wrap">
      <h1>Voyages</h1>
      {!up.length ? <div className="empty-trip"><div><h2>Aucun voyage réservé… pour l'instant !</h2><p className="muted">Il est temps de dépoussiérer vos bagages et de préparer votre prochaine aventure.</p><Link to="/" className="outline-btn">Commencer les recherches</Link></div><div className="et-img"><Photo seed={8} v={0} /></div></div>
        : <><h2>À venir</h2><div className="trips">{up.map(b => <T key={b.id} b={b} />)}</div></>}
      {past.length > 0 && <><h2 style={{ marginTop: 40 }}>Voyages passés et annulés</h2><div className="trips">{past.map(b => <T key={b.id} b={b} />)}</div></>}
    </main>
  )
}

export function TripDetail() {
  const { id = '' } = useParams()
  const [sp] = useSearchParams()
  const { bookings, listing, money, set, notify, myReviews } = useStore()
  const [cancel, setCancel] = useState(false)
  const [rev, setRev] = useState(false)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const b = bookings.find(x => x.id === id)
  const l = b && listing(b.listingId)
  if (!b || !l) return <NotFound />
  const host = hostOf(l.hostId)
  const n = nightsBetween(b.start, b.end)
  const daysBefore = nightsBetween(iso(new Date()), b.start)
  const refund = l.cancellation === 'flexible' ? (daysBefore >= 1 ? b.total : 0) : l.cancellation === 'moderate' ? (daysBefore >= 5 ? b.total : Math.round(b.total / 2)) : (daysBefore >= 7 ? Math.round(b.total / 2) : 0)
  const reviewed = myReviews.some(r => r.listingId === l.id)
  return (
    <main className="wrap narrow">
      {sp.get('new') && <div className="success"><Check /> {b.status === 'confirmed' ? 'Votre réservation est confirmée ! Vous allez à ' + l.city + '.' : 'Demande envoyée. L\'hôte a 24 h pour répondre.'}</div>}
      <div className="trip-hero"><Photo seed={l.seed} /></div>
      <h1>{l.title}</h1>
      <div className="trip-grid">
        <div><b>Arrivée</b><div>{fmtDate(b.start, { weekday: 'short', day: 'numeric', month: 'short' })}</div><div className="muted">{l.checkIn}</div></div>
        <div><b>Départ</b><div>{fmtDate(b.end, { weekday: 'short', day: 'numeric', month: 'short' })}</div><div className="muted">{l.checkOut}</div></div>
        <div><b>Voyageurs</b><div>{b.guests}</div></div>
        <div><b>Statut</b><div><span className={'status ' + b.status}>{{ confirmed: 'Confirmée', pending: 'En attente', cancelled: 'Annulée' }[b.status]}</span></div></div>
      </div>
      <hr />
      <div className="trip-actions">
        <Link to="/inbox" className="row gap"><MessageSquare size={20} /> Envoyer un message à {host?.name ?? 'l\'hôte'}</Link>
        <Link to={`/rooms/${l.id}`} className="row gap"><Key size={20} /> Afficher l'annonce</Link>
        <span className="row gap"><MapPin size={20} /> {l.area}, {l.city} (adresse exacte envoyée 48 h avant)</span>
        <span className="row gap"><Wifi size={20} /> Wi-Fi : AtlasGuest / code communiqué à l'arrivée</span>
      </div>
      <hr />
      <h2>Informations de paiement</h2>
      <div className="lines"><div><span>{n} nuits</span><span></span></div><div className="strong"><span>Total payé</span><span>{money(b.total)}</span></div><div className="muted small"><span>Réservation n° {b.id.toUpperCase()}</span><span></span></div></div>
      <hr />
      <div className="row gap wrap-row">
        {b.status !== 'cancelled' && b.end >= iso(new Date()) && <button className="outline-btn" onClick={() => setCancel(true)}>Annuler la réservation</button>}
        {!reviewed && b.status !== 'cancelled' && <button className="btn" onClick={() => setRev(true)}>Laisser un avis</button>}
        {reviewed && <span className="muted">Merci, votre avis est publié.</span>}
      </div>
      <Modal open={cancel} onClose={() => setCancel(false)} title="Annuler la réservation" footer={<><button className="link" onClick={() => setCancel(false)}>Garder</button><button className="btn" onClick={() => { set(s => ({ bookings: s.bookings.map(x => x.id === b.id ? { ...x, status: 'cancelled' } : x) })); setCancel(false); notify('Réservation annulée') }}>Confirmer l'annulation</button></>}>
        <p>Selon les conditions <b>{{ flexible: 'flexibles', moderate: 'modérées', strict: 'strictes' }[l.cancellation]}</b> de l'hôte, vous serez remboursé de :</p>
        <p className="price">{money(refund)}</p>
        <p className="muted small">Le remboursement arrive sous 5 à 10 jours ouvrés. (Simulation.)</p>
      </Modal>
      <Modal open={rev} onClose={() => setRev(false)} title="Votre avis" footer={<button className="btn" disabled={text.trim().length < 10} onClick={() => { set(s => ({ myReviews: [{ id: 'mr' + Date.now(), listingId: l.id, authorId: 'Vous', date: 'décembre 2026', rating, text }, ...s.myReviews] })); setRev(false); notify('Avis publié') }}>Publier</button>}>
        <p>Comment s'est passé votre séjour à {l.city} ?</p><Stars value={rating} onChange={setRating} size={30} />
        <textarea className="input" rows={5} value={text} onChange={e => setText(e.target.value)} placeholder="Racontez ce que vous avez aimé (10 caractères minimum)" />
      </Modal>
    </main>
  )
}

/* ---------- Favoris ---------- */
export function Wishlists() {
  const { wishlists, listing, me, setAuthOpen } = useStore()
  if (!me) return <main className="wrap"><h1>Favoris</h1><Empty title="Connectez-vous pour voir vos favoris"><button className="btn" onClick={() => setAuthOpen(true)}>Connexion</button></Empty></main>
  return (
    <main className="wrap">
      <h1>Favoris</h1>
      {!wishlists.length && <Empty title="Créez votre première liste de favoris"><p className="muted">Pendant vos recherches, cliquez sur le cœur pour enregistrer les logements qui vous plaisent.</p><Link to="/" className="btn">Explorer</Link></Empty>}
      <div className="wl-grid">{wishlists.map(w => { const ls = w.ids.map(listing).filter(Boolean) as Listing[]; return (
        <Link key={w.id} to={`/wishlists/${w.id}`} className="wl"><div className="wl-img">{ls[0] ? <Photo seed={ls[0].seed} /> : <div className="ph"><Heart /></div>}</div><b>{w.name}</b><div className="muted small">{w.ids.length} enregistré{w.ids.length > 1 ? 's' : ''}</div></Link>
      ) })}</div>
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
        <div className="row between"><button className="icon-btn" onClick={() => nav('/wishlists')} aria-label="Retour"><ChevronLeft /></button><button className="link" onClick={() => setEdit(true)}>Paramètres</button></div>
        <h1>{w.name}</h1>
        {!ls.length && <Empty title="Aucun logement enregistré"><Link to="/" className="btn">Explorer</Link></Empty>}
        <div className="grid g2">{ls.map(l => <ListingCard key={l.id} l={l} />)}</div>
      </section>
      <aside className="map-col"><MapView items={ls} /></aside>
      <Modal open={edit} onClose={() => setEdit(false)} title="Paramètres" footer={<><button className="link" onClick={() => { set(s => ({ wishlists: s.wishlists.filter(x => x.id !== id) })); notify('Liste supprimée'); nav('/wishlists') }}>Supprimer la liste</button><button className="btn dark" onClick={() => { set(s => ({ wishlists: s.wishlists.map(x => x.id === id ? { ...x, name } : x) })); setEdit(false) }}>Enregistrer</button></>}>
        <label className="field">Nom<input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={50} /></label>
      </Modal>
    </div>
  )
}

export function NotFound() {
  return <main className="wrap"><Empty title="Oups, cette page est introuvable"><p className="muted">Le lien est peut-être cassé ou la page a été supprimée.</p><Link to="/" className="btn">Retour à l'accueil</Link></Empty></main>
}
