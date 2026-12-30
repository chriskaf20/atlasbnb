import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
  Award,
  Send,
  User,
  Lock,
  CreditCard,
  Bell,
  Globe,
  Eye,
  Plus,
  Briefcase,
  Languages,
  MapPin,
  Mail,
  Phone,
  Info,
} from 'lucide-react'
import { HELP } from './data'
import { useStore, STORAGE_KEY, type Settings } from './store'
import { average, hostOf, ratingLabel, thisYear } from './lib'
import { Avatar, ListingPhoto } from './Photo'
import { LogoMark } from './Brand'
import { Modal, ListingCard, Stars } from './ui'
import { Empty, NotFound } from './pages_guest'

const SUPPORT = { listingId: '', withId: 'support', withName: 'Assistance AtlasBNB' }

/* ---------- Messages ---------- */
export function Inbox() {
  const { threads, listing, set, me, setAuthOpen, postMessages } = useStore()
  const [sp] = useSearchParams()
  // ?with=… ouvre une conversation précise ; sur mobile on commence par la liste
  const [open, setOpen] = useState<string | null>(
    () =>
      threads.find(x => x.withId === sp.get('with'))?.id ??
      (window.matchMedia('(max-width: 860px)').matches ? null : (threads[0]?.id ?? null)),
  )
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const t = threads.find(x => x.id === open)
  // Une conversation affichée est lue, y compris quand une réponse y arrive
  useEffect(() => {
    if (t?.unread)
      set(s => ({ threads: s.threads.map(x => (x.id === t.id ? { ...x, unread: false } : x)) }))
  }, [t?.id, t?.unread, set])
  if (!me)
    return (
      <main className="wrap">
        <h1>Messages</h1>
        <Empty title="Connectez-vous pour voir vos messages">
          <button className="btn" onClick={() => setAuthOpen(true)}>
            Connexion
          </button>
        </Empty>
      </main>
    )
  const l = t && listing(t.listingId)
  const list = threads.filter(x => filter === 'all' || x.unread)
  const send = () => {
    if (!t || !text.trim()) return
    const meta = { listingId: t.listingId, withId: t.withId, withName: t.withName }
    postMessages(meta, [{ from: 'me', text: text.trim(), t: Date.now() }], false)
    setText('')
    window.setTimeout(
      () =>
        postMessages(meta, [
          {
            from: t.withId,
            text: 'Bien reçu, merci ! Je reviens vers vous rapidement.',
            t: Date.now(),
          },
        ]),
      1500,
    )
  }
  return (
    <main className={'inbox' + (t ? ' has-open' : '')}>
      <aside className="inbox-list">
        <h1>Messages</h1>
        <div className="chips">
          <button
            className={'chip' + (filter === 'all' ? ' on' : '')}
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Tous
          </button>
          <button
            className={'chip' + (filter === 'unread' ? ' on' : '')}
            aria-pressed={filter === 'unread'}
            onClick={() => setFilter('unread')}
          >
            Non lus
          </button>
        </div>
        {!list.length && (
          <div className="empty small">
            <h3>Aucun message</h3>
            <p className="muted">
              Quand vous contactez un hôte ou réservez, vos conversations apparaissent ici.
            </p>
          </div>
        )}
        {list.map(x => {
          const last = x.messages[x.messages.length - 1]
          const xl = listing(x.listingId)
          return (
            <button
              key={x.id}
              className={'thread' + (x.id === open ? ' on' : '')}
              onClick={() => setOpen(x.id)}
            >
              <Avatar name={x.withName} seed={hostOf(x.withId)?.seed ?? 2} size={48} />
              <div className="grow">
                <div className="row between">
                  <b>{x.withName}</b>
                  <span className="muted small">
                    {last &&
                      new Date(last.t).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                      })}
                  </span>
                </div>
                <div className="muted small ellipsis">{last?.text}</div>
                <div className="muted small">{xl?.city}</div>
              </div>
              {x.unread && <span className="dot inline" aria-label="Non lu" />}
            </button>
          )
        })}
      </aside>
      <section className="inbox-chat">
        {t ? (
          <>
            <div className="chat-head">
              <button
                className="icon-btn show-sm"
                onClick={() => setOpen(null)}
                aria-label="Retour"
              >
                <ChevronLeft />
              </button>
              <b>{t.withName}</b>
              {l && (
                <Link to={`/rooms/${l.id}`} className="muted small">
                  {l.title}
                </Link>
              )}
            </div>
            <div className="chat-body" aria-live="polite">
              {t.messages.map((m, i) => (
                <div key={i} className={'bubble-row' + (m.from === 'me' ? ' mine' : '')}>
                  {m.from !== 'me' && (
                    <Avatar name={t.withName} seed={hostOf(t.withId)?.seed ?? 2} size={32} />
                  )}
                  <div className="bubble">
                    {m.text}
                    <div className="small muted">
                      {new Date(m.t).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <form
              className="chat-input"
              onSubmit={e => {
                e.preventDefault()
                send()
              }}
            >
              <input
                className="input"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Écrivez un message"
                aria-label="Votre message"
              />
              <button className="round big" aria-label="Envoyer" disabled={!text.trim()}>
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="empty">
            <h3>Sélectionnez une conversation</h3>
          </div>
        )}
      </section>
      {l && (
        <aside className="inbox-side">
          <div className="side-img">
            <ListingPhoto l={l} />
          </div>
          <h3>{l.title}</h3>
          <p className="muted">
            {l.area}, {l.city}
          </p>
          <Link to={`/rooms/${l.id}`} className="outline-btn">
            Voir l'annonce
          </Link>
        </aside>
      )}
    </main>
  )
}

/* ---------- Profil ---------- */
export function Profile() {
  const { id = '' } = useParams()
  const { me, allListings, reviewsFor, set, notify, settings, setAuthOpen } = useStore()
  const [edit, setEdit] = useState(false)
  const isMe = id === 'me'
  const hu = isMe ? undefined : hostOf(id)
  const u = isMe ? me : hu
  const [form, setForm] = useState({ bio: '', work: '', city: '', languages: '' })
  if (isMe && !me)
    return (
      <main className="wrap">
        <Empty title="Connectez-vous pour voir votre profil">
          <button className="btn" onClick={() => setAuthOpen(true)}>
            Connexion
          </button>
        </Empty>
      </main>
    )
  if (!u) return <NotFound />
  const ls = allListings.filter(l => l.hostId === (isMe ? 'me' : id))
  const revsAll = ls.flatMap(l => reviewsFor(l.id))
  const years = thisYear() - u.joined
  const source = hu?.hotel ? ls[0]?.hotel?.source : undefined
  const showCity = !isMe || settings.privacy.showCity
  const openEdit = () => {
    if (me)
      setForm({ bio: me.bio, work: me.work, city: me.city, languages: me.languages.join(', ') })
    setEdit(true)
  }
  return (
    <main className="wrap profile">
      <aside>
        <div className="profile-card">
          <Avatar name={u.name} seed={hu?.seed ?? 4} size={104} />
          <h2>{u.name}</h2>
          {hu?.hotel ? (
            <div className="small muted">Établissement hôtelier</div>
          ) : (
            hu?.superhost && (
              <div className="small row gap">
                <Award size={14} /> Super-hôte
              </div>
            )
          )}
          {!hu?.hotel && (
            <div className="host-stats">
              <div>
                <b>{revsAll.length}</b>
                <span>avis</span>
              </div>
              <div>
                <b>{ratingLabel(average(revsAll.map(r => r.rating)))}</b>
                <span>note</span>
              </div>
              <div>
                <b>{years > 0 ? years : '< 1'}</b>
                <span>an{years > 1 ? 's' : ''} sur AtlasBNB</span>
              </div>
            </div>
          )}
        </div>
        {hu?.hotel ? (
          <div className="verif">
            <h3>Source des informations</h3>
            <div className="row gap small">
              <Info size={18} /> Fiche établie à partir d'informations publiques
              {source ? ` (${source})` : ''}. Elle n'a pas encore été vérifiée par l'établissement.
            </div>
          </div>
        ) : (
          <div className="verif">
            <h3>Informations confirmées</h3>
            {isMe && me ? (
              <>
                <div className="row gap">
                  <ShieldCheck size={18} /> Identité{me.verified ? '' : ' (à faire)'}
                </div>
                {me.email && (
                  <div className="row gap">
                    <Mail size={18} /> Adresse e-mail
                  </div>
                )}
                {me.phone && (
                  <div className="row gap">
                    <Phone size={18} /> Numéro de téléphone
                  </div>
                )}
                {!me.verified && (
                  <button
                    className="link"
                    onClick={() => {
                      set(s => ({ me: s.me && { ...s.me, verified: true } }))
                      notify('Identité vérifiée (simulation)')
                    }}
                  >
                    Vérifier mon identité
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="row gap">
                  <ShieldCheck size={18} /> Identité
                </div>
                <div className="row gap">
                  <Mail size={18} /> Adresse e-mail
                </div>
                <div className="row gap">
                  <Phone size={18} /> Numéro de téléphone
                </div>
              </>
            )}
          </div>
        )}
      </aside>
      <section>
        <h1>À propos de {isMe ? 'moi' : u.name}</h1>
        {isMe && (
          <button className="outline-btn" onClick={openEdit}>
            Modifier le profil
          </button>
        )}
        <div className="pfacts">
          {u.work && (
            <div className="row gap">
              <Briefcase size={18} /> Profession : {u.work}
            </div>
          )}
          {(isMe || u.languages.length > 0) && (
            <div className="row gap">
              <Languages size={18} /> Parle {u.languages.join(', ') || '—'}
            </div>
          )}
          {showCity && (
            <div className="row gap">
              <MapPin size={18} /> {hu?.hotel ? 'Situé à' : 'Habite à'} {u.city || '—'}
            </div>
          )}
        </div>
        <p>
          {u.bio ||
            (isMe
              ? 'Ajoutez quelques mots sur vous pour que les hôtes apprennent à vous connaître.'
              : '')}
        </p>
        {ls.length > 0 && (
          <>
            <hr />
            <h2>{isMe ? 'Mes annonces' : hu?.hotel ? 'Sur AtlasBNB' : `Annonces de ${u.name}`}</h2>
            <div className="grid g3">
              {ls.map(l => (
                <ListingCard key={l.id} l={l} />
              ))}
            </div>
          </>
        )}
        {revsAll.length > 0 && (
          <>
            <hr />
            <h2>Avis sur {isMe ? 'mes logements' : u.name}</h2>
            <div className="reviews">
              {revsAll.slice(0, 4).map(r => (
                <div key={r.id} className="review">
                  <b>{r.authorId}</b>
                  <div className="muted small">{r.date}</div>
                  <Stars value={r.rating} size={11} />
                  <p>{r.text}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Modifier le profil"
        footer={
          <button
            className="btn dark"
            onClick={() => {
              set(s => ({
                me: s.me && {
                  ...s.me,
                  bio: form.bio.trim(),
                  work: form.work.trim(),
                  city: form.city.trim(),
                  languages: form.languages
                    .split(',')
                    .map(x => x.trim())
                    .filter(Boolean),
                },
              }))
              setEdit(false)
              notify('Profil mis à jour')
            }}
          >
            Enregistrer
          </button>
        }
      >
        <label className="field">
          Profession
          <input
            className="input"
            value={form.work}
            onChange={e => setForm({ ...form, work: e.target.value })}
          />
        </label>
        <label className="field">
          Ville
          <input
            className="input"
            value={form.city}
            onChange={e => setForm({ ...form, city: e.target.value })}
          />
        </label>
        <label className="field">
          Langues (séparées par des virgules)
          <input
            className="input"
            value={form.languages}
            onChange={e => setForm({ ...form, languages: e.target.value })}
          />
        </label>
        <label className="field">
          À propos
          <textarea
            className="input"
            rows={4}
            value={form.bio}
            onChange={e => setForm({ ...form, bio: e.target.value })}
          />
        </label>
      </Modal>
    </main>
  )
}

/* ---------- Compte ---------- */
const ACCOUNT = [
  { id: 'personal', icon: User, t: 'Informations personnelles', d: 'Nom, e-mail, téléphone' },
  { id: 'security', icon: Lock, t: 'Connexion et sécurité', d: 'Mot de passe et vérification' },
  {
    id: 'payments',
    icon: CreditCard,
    t: 'Paiements et versements',
    d: 'Moyens de paiement, versements, crédits',
  },
  { id: 'notifications', icon: Bell, t: 'Notifications', d: 'Choisissez ce que vous recevez' },
  { id: 'privacy', icon: Eye, t: 'Confidentialité', d: 'Données personnelles et partage' },
  { id: 'preferences', icon: Globe, t: 'Préférences', d: 'Langue et devise' },
]
export function Account() {
  const { me, setAuthOpen } = useStore()
  return (
    <main className="wrap">
      <h1>Compte</h1>
      {me ? (
        <p>
          <b>{me.name}</b>
          {me.email && `, ${me.email}`} ·{' '}
          <Link to="/users/me" className="underline">
            Accéder au profil
          </Link>
        </p>
      ) : (
        <p>
          <button className="link underline" onClick={() => setAuthOpen(true)}>
            Connectez-vous
          </button>{' '}
          pour gérer votre compte. Les préférences restent accessibles.
        </p>
      )}
      <div className="acc-grid">
        {ACCOUNT.map(a => (
          <Link key={a.id} to={`/account/${a.id}`} className="acc-card">
            <a.icon size={28} />
            <b>{a.t}</b>
            <span className="muted small">{a.d}</span>
          </Link>
        ))}
      </div>
    </main>
  )
}

// Composant à part (et non défini dans AccountSection) : sinon le champ est recréé à chaque frappe.
function AccountRow({
  label,
  value,
  onSave,
  required,
}: {
  label: string
  value: string
  onSave: (v: string) => void
  required?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  if (!editing)
    return (
      <div className="acc-row">
        <div>
          <b>{label}</b>
          <div className="muted">{value || 'Non renseigné'}</div>
        </div>
        <button
          className="link underline"
          onClick={() => {
            setVal(value)
            setEditing(true)
          }}
        >
          {value ? 'Modifier' : 'Ajouter'}
        </button>
      </div>
    )
  return (
    <form
      className="acc-row"
      onSubmit={e => {
        e.preventDefault()
        onSave(val.trim())
        setEditing(false)
      }}
    >
      <label className="grow field">
        <b>{label}</b>
        <input className="input" value={val} onChange={e => setVal(e.target.value)} autoFocus />
      </label>
      <div className="row gap" style={{ alignSelf: 'flex-end', marginBottom: 12 }}>
        <button className="btn dark" disabled={required && !val.trim()}>
          Enregistrer
        </button>
        <button type="button" className="link" onClick={() => setEditing(false)}>
          Annuler
        </button>
      </div>
    </form>
  )
}

export function AccountSection() {
  const { section = '' } = useParams()
  const { me, set, settings, notify, bookings, setAuthOpen } = useStore()
  const meta = ACCOUNT.find(a => a.id === section)
  if (!meta) return <NotFound />
  const setSettings = (p: Partial<Settings>) => set(s => ({ settings: { ...s.settings, ...p } }))
  const head = (
    <>
      <div className="crumbs">
        <Link to="/account">Compte</Link> <ChevronRight size={14} /> {meta.t}
      </div>
      <h1>{meta.t}</h1>
    </>
  )
  if (!me && section !== 'preferences')
    return (
      <main className="wrap narrow">
        {head}
        <Empty title="Connectez-vous pour gérer ces réglages">
          <button className="btn" onClick={() => setAuthOpen(true)}>
            Connexion
          </button>
        </Empty>
      </main>
    )
  const saveMe = (k: 'name' | 'email' | 'phone' | 'city') => (v: string) => {
    set(s => ({ me: s.me && { ...s.me, [k]: v } }))
    notify('Enregistré')
  }
  return (
    <main className="wrap narrow">
      {head}
      {section === 'personal' && me && (
        <>
          <AccountRow label="Nom" value={me.name} onSave={saveMe('name')} required />
          <AccountRow label="Adresse e-mail" value={me.email} onSave={saveMe('email')} />
          <AccountRow label="Numéro de téléphone" value={me.phone} onSave={saveMe('phone')} />
          <AccountRow label="Adresse" value={me.city} onSave={saveMe('city')} />
        </>
      )}
      {section === 'security' && me && (
        <>
          <div className="acc-row">
            <div>
              <b>Mot de passe</b>
              <div className="muted">Connexion par code à usage unique</div>
            </div>
            <button
              className="link underline"
              onClick={() => notify('Lien de réinitialisation envoyé (simulation)')}
            >
              Mettre à jour
            </button>
          </div>
          <label className="toggle-row">
            <div>
              <b>Vérification en deux étapes</b>
              <div className="muted small">Code envoyé par SMS à chaque connexion</div>
            </div>
            <input
              type="checkbox"
              className="switch"
              checked={!!settings.twoFactor}
              onChange={e => {
                setSettings({ twoFactor: e.target.checked })
                notify(
                  e.target.checked
                    ? 'Vérification en deux étapes activée'
                    : 'Vérification en deux étapes désactivée',
                )
              }}
            />
          </label>
          <div className="acc-row">
            <div>
              <b>Pièce d'identité</b>
              <div className="muted">{me.verified ? 'Vérifiée' : 'Non fournie'}</div>
            </div>
            {!me.verified && (
              <button
                className="link underline"
                onClick={() => {
                  set(s => ({ me: s.me && { ...s.me, verified: true } }))
                  notify('Identité vérifiée (simulation)')
                }}
              >
                Ajouter
              </button>
            )}
          </div>
          <div className="acc-row">
            <div>
              <b>Désactiver votre compte</b>
              <div className="muted">Cette action est définitive.</div>
            </div>
            <button
              className="link err"
              onClick={() => notify("Fonction désactivée dans l'aperçu")}
            >
              Désactiver
            </button>
          </div>
        </>
      )}
      {section === 'payments' && (
        <>
          <h2>Moyens de paiement</h2>
          <div className="acc-row">
            <div>
              <b>
                {settings.cardLast4
                  ? `Carte se terminant par ${settings.cardLast4}`
                  : 'Aucune carte enregistrée'}
              </b>
              <div className="muted">
                {settings.cardLast4
                  ? "Utilisée lors de votre dernière réservation. Le numéro complet n'est jamais conservé."
                  : 'Elle sera indiquée ici après une réservation par carte.'}
              </div>
            </div>
            {settings.cardLast4 && (
              <button
                className="link underline"
                onClick={() => setSettings({ cardLast4: undefined })}
              >
                Supprimer
              </button>
            )}
          </div>
          <h2>Versements (hôtes)</h2>
          {[
            'Virement bancaire (Rawbank, Equity BCDC…)',
            'M-Pesa',
            'Orange Money',
            'Airtel Money',
          ].map(o => (
            <label key={o} className="radio-card">
              <input
                type="radio"
                name="payout"
                checked={settings.payout === o}
                onChange={() => {
                  setSettings({ payout: o })
                  notify('Mode de versement enregistré')
                }}
              />{' '}
              {o}
            </label>
          ))}
          <h2>Historique</h2>
          <p className="muted">
            {bookings.length
              ? `${bookings.length} paiement${bookings.length > 1 ? 's' : ''} effectué${bookings.length > 1 ? 's' : ''}.`
              : 'Aucune transaction pour le moment.'}
          </p>
        </>
      )}
      {section === 'notifications' && (
        <>
          {(
            [
              ['messages', 'Messages', 'Messages des hôtes et des voyageurs'],
              ['reminders', 'Rappels', 'Réservations, avis à laisser, arrivée'],
              ['promos', 'Offres et inspiration', 'Promotions et idées de voyage'],
              ['news', 'Actualités AtlasBNB', 'Nouveautés et conseils'],
            ] as const
          ).map(([k, l, d]) => (
            <label key={k} className="toggle-row">
              <div>
                <b>{l}</b>
                <div className="muted small">{d}</div>
              </div>
              <input
                type="checkbox"
                className="switch"
                checked={!!settings.notif[k]}
                onChange={e => setSettings({ notif: { ...settings.notif, [k]: e.target.checked } })}
              />
            </label>
          ))}
        </>
      )}
      {section === 'privacy' && (
        <>
          <label className="toggle-row">
            <div>
              <b>Afficher ma ville sur mon profil</b>
            </div>
            <input
              type="checkbox"
              className="switch"
              checked={settings.privacy.showCity}
              onChange={e =>
                setSettings({ privacy: { ...settings.privacy, showCity: e.target.checked } })
              }
            />
          </label>
          <label className="toggle-row">
            <div>
              <b>Inclure mon profil dans les moteurs de recherche</b>
            </div>
            <input
              type="checkbox"
              className="switch"
              checked={settings.privacy.searchable}
              onChange={e =>
                setSettings({ privacy: { ...settings.privacy, searchable: e.target.checked } })
              }
            />
          </label>
          <div className="acc-row">
            <div>
              <b>Effacer les données de l'aperçu</b>
              <div className="muted">
                Supprime les réservations, favoris et messages enregistrés dans ce navigateur.
              </div>
            </div>
            <button
              className="link err"
              onClick={() => {
                try {
                  localStorage.removeItem(STORAGE_KEY)
                } catch {
                  /* rien */
                }
                location.reload()
              }}
            >
              Effacer
            </button>
          </div>
        </>
      )}
      {section === 'preferences' && (
        <>
          <h2>Langue</h2>
          <div className="seg">
            {(
              [
                ['fr', 'Français'],
                ['en', 'English'],
                ['sw', 'Kiswahili'],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                className={settings.lang === k ? 'on' : ''}
                aria-pressed={settings.lang === k}
                onClick={() => {
                  setSettings({ lang: k })
                  if (k !== 'fr') notify('Traduction prévue dans une prochaine version')
                }}
              >
                {l}
              </button>
            ))}
          </div>
          <h2>Devise</h2>
          <div className="seg">
            {(
              [
                ['USD', 'Dollar US ($)'],
                ['CDF', 'Franc congolais (FC)'],
                ['EUR', 'Euro (€)'],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                className={settings.currency === k ? 'on' : ''}
                aria-pressed={settings.currency === k}
                onClick={() => setSettings({ currency: k })}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="muted small">Taux de conversion indicatifs dans l'aperçu.</p>
        </>
      )}
    </main>
  )
}

/* ---------- Centre d'aide ---------- */
export function Help() {
  const { requireAuth, set } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('Voyageurs')
  const res = q
    ? HELP.filter(h => (h.title + h.body).toLowerCase().includes(q.toLowerCase()))
    : HELP.filter(h => h.cat === tab)
  const contact = () =>
    requireAuth(() => {
      set(s =>
        s.threads.some(t => t.withId === SUPPORT.withId)
          ? {}
          : {
              threads: [
                {
                  id: 't' + Date.now(),
                  ...SUPPORT,
                  unread: false,
                  messages: [
                    {
                      from: SUPPORT.withId,
                      text: "Bonjour, ici l'assistance AtlasBNB. Comment pouvons-nous vous aider ? (Aperçu : les réponses sont simulées.)",
                      t: Date.now(),
                    },
                  ],
                },
                ...s.threads,
              ],
            },
      )
      nav('/inbox?with=' + SUPPORT.withId)
    })
  return (
    <main>
      <div className="help-hero">
        <div className="wrap">
          <h1>Bonjour, comment pouvons-nous vous aider ?</h1>
          <div className="help-search">
            <Search size={18} />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Rechercher un article d'aide"
              aria-label="Rechercher"
            />
          </div>
        </div>
      </div>
      <div className="wrap">
        {!q && (
          <div className="tabs">
            {['Voyageurs', 'Hôtes', 'Sécurité', 'Compte'].map(t => (
              <button
                key={t}
                className={tab === t ? 'on' : ''}
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
        <div className="help-grid">
          {res.map(h => (
            <Link key={h.id} to={`/help/${h.id}`} className="help-card">
              <b>{h.title}</b>
              <span className="muted small">{h.body.slice(0, 90)}…</span>
            </Link>
          ))}
        </div>
        {!res.length && <Empty title="Aucun article trouvé" />}
        <div className="contact-box">
          <h2>Besoin d'aide supplémentaire ?</h2>
          <p className="muted">Notre équipe répond 24 h/24 en français, swahili et anglais.</p>
          <button className="btn dark" onClick={contact}>
            Nous contacter
          </button>
        </div>
      </div>
    </main>
  )
}
export function HelpArticle() {
  const { id = '' } = useParams()
  const h = HELP.find(x => x.id === id)
  const [voted, setVoted] = useState(false)
  if (!h) return <NotFound />
  return (
    <main className="wrap narrow">
      <div className="crumbs">
        <Link to="/help">Centre d'aide</Link> <ChevronRight size={14} /> {h.cat}
      </div>
      <h1>{h.title}</h1>
      <p className="lead">{h.body}</p>
      <hr />
      {voted ? (
        <p>Merci pour votre retour.</p>
      ) : (
        <div className="row gap">
          <span>Cet article vous a-t-il été utile ?</span>
          <button className="outline-btn" onClick={() => setVoted(true)}>
            Oui
          </button>
          <button className="outline-btn" onClick={() => setVoted(true)}>
            Non
          </button>
        </div>
      )}
      <h3>Articles liés</h3>
      {HELP.filter(x => x.cat === h.cat && x.id !== id).map(x => (
        <div key={x.id}>
          <Link className="underline" to={`/help/${x.id}`}>
            {x.title}
          </Link>
        </div>
      ))}
    </main>
  )
}

export function About() {
  return (
    <main className="wrap narrow">
      <h1>À propos d'AtlasBNB</h1>
      <p className="lead">
        AtlasBNB met en relation des voyageurs et des hôtes qui louent maisons, appartements et
        chambres pour de courts séjours. Né à Lubumbashi, pensé pour l'Afrique centrale et ouvert au
        monde.
      </p>
      <p className="muted">
        Pages Confidentialité, Conditions, Carrières et Presse : contenu à rédiger.
      </p>
      <Link to="/" className="btn">
        Retour à l'accueil
      </Link>
    </main>
  )
}

/* ---------- Connexion / inscription ---------- */
export function AuthModal() {
  const { authOpen, setAuthOpen, login, notify } = useStore()
  const [step, setStep] = useState<'start' | 'finish'>('start')
  const [mode, setMode] = useState<'email' | 'phone'>('phone')
  const [cc, setCc] = useState('+243')
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [google, setGoogle] = useState(false)
  const reset = () => {
    setStep('start')
    setCode('')
    setGoogle(false)
  }
  // Fermer sans se connecter abandonne l'action qui avait demandé la connexion
  const close = () => {
    setAuthOpen(false)
    reset()
  }
  const idOk =
    mode === 'email' ? /^\S+@\S+\.\S+$/.test(id.trim()) : id.replace(/\D/g, '').length >= 8
  const finish = () => {
    const first = name.trim() || 'Voyageur'
    login({
      id: 'me',
      name: first,
      email: mode === 'email' && !google ? id.trim() : '',
      phone: mode === 'phone' ? `${cc} ${id.trim()}` : '',
      city: 'Lubumbashi, RDC',
      bio: '',
      work: '',
      languages: ['Français'],
      verified: false,
      joined: thisYear(),
    })
    notify(`Bienvenue sur AtlasBNB, ${first} !`)
    reset()
  }
  return (
    <Modal open={authOpen} onClose={close} title="Connexion ou inscription">
      {step === 'start' ? (
        <>
          <div className="row gap" style={{ marginBottom: 16 }}>
            <LogoMark height={40} />
            <h2 style={{ margin: 0 }}>Bienvenue sur AtlasBNB</h2>
          </div>
          {mode === 'phone' ? (
            <div className="field">
              Numéro de téléphone
              <div className="row gap">
                <select
                  className="input"
                  style={{ width: 150 }}
                  value={cc}
                  onChange={e => setCc(e.target.value)}
                  aria-label="Indicatif du pays"
                >
                  <option value="+243">RDC +243</option>
                  <option value="+27">Afr. du Sud +27</option>
                  <option value="+255">Tanzanie +255</option>
                  <option value="+33">France +33</option>
                </select>
                <input
                  className="input grow"
                  inputMode="tel"
                  value={id}
                  onChange={e => setId(e.target.value)}
                  placeholder="97 000 0000"
                  aria-label="Numéro de téléphone"
                />
              </div>
            </div>
          ) : (
            <label className="field">
              Adresse e-mail
              <input
                className="input"
                type="email"
                value={id}
                onChange={e => setId(e.target.value)}
                placeholder="vous@exemple.com"
              />
            </label>
          )}
          <p className="muted small">
            Nous vous enverrons un code de confirmation. (Dans l'aperçu, tout code à 4 chiffres
            fonctionne.)
          </p>
          <button className="btn block big" disabled={!idOk} onClick={() => setStep('finish')}>
            Continuer
          </button>
          <div className="or">
            <span>ou</span>
          </div>
          <button
            className="outline-btn block"
            onClick={() => {
              setMode(mode === 'phone' ? 'email' : 'phone')
              setId('')
            }}
          >
            {mode === 'phone' ? (
              <>
                <Mail size={16} /> Continuer avec un e-mail
              </>
            ) : (
              <>
                <Phone size={16} /> Continuer avec un téléphone
              </>
            )}
          </button>
          <button
            className="outline-btn block"
            onClick={() => {
              setGoogle(true)
              setMode('email')
              setStep('finish')
            }}
          >
            Continuer avec Google
          </button>
        </>
      ) : (
        <>
          {!google && (
            <label className="field">
              Code reçu
              <input
                className="input"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="1234"
              />
            </label>
          )}
          <label className="field">
            Prénom
            <input
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Votre prénom"
            />
          </label>
          <p className="muted small">
            En continuant, vous acceptez les Conditions et la Politique de confidentialité
            d'AtlasBNB.
          </p>
          <button
            className="btn block big"
            disabled={(!google && code.length < 4) || !name.trim()}
            onClick={finish}
          >
            Accepter et continuer
          </button>
          <button className="link" onClick={reset}>
            <ChevronLeft size={14} /> Retour
          </button>
        </>
      )}
    </Modal>
  )
}

/* ---------- Enregistrer dans une liste de favoris ---------- */
export function SaveModal() {
  const { saveTarget, setSaveTarget, wishlists, set, listing, notify } = useStore()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const nav = useNavigate()
  if (!saveTarget) return null
  const close = () => {
    setSaveTarget(null)
    setCreating(false)
    setName('')
  }
  const add = (wid: string, wname: string) => {
    set(s => ({
      wishlists: s.wishlists.map(w =>
        w.id === wid && !w.ids.includes(saveTarget) ? { ...w, ids: [...w.ids, saveTarget] } : w,
      ),
    }))
    notify(`Enregistré dans « ${wname} »`)
    close()
  }
  const create = () => {
    const n = name.trim()
    set(s => ({
      wishlists: [...s.wishlists, { id: 'w' + Date.now(), name: n, ids: [saveTarget] }],
    }))
    notify(`Enregistré dans « ${n} »`)
    close()
  }
  return (
    <Modal
      open
      onClose={close}
      title={creating ? 'Créer une liste' : 'Enregistrer dans une liste de favoris'}
      footer={
        creating ? (
          <>
            <button className="link" onClick={() => setCreating(false)}>
              Annuler
            </button>
            <button className="btn dark" disabled={!name.trim()} onClick={create}>
              Créer
            </button>
          </>
        ) : (
          <button className="btn dark block" onClick={() => setCreating(true)}>
            <Plus size={16} /> Créer une liste
          </button>
        )
      }
    >
      {creating ? (
        <form
          onSubmit={e => {
            e.preventDefault()
            if (name.trim()) create()
          }}
        >
          <label className="field">
            Nom
            <input
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={50}
              placeholder="Ex. Week-end à Kipopo"
              autoFocus
            />
          </label>
        </form>
      ) : (
        <div className="wl-grid small">
          {wishlists.map(w => {
            const l = listing(w.ids[0])
            return (
              <button key={w.id} className="wl" onClick={() => add(w.id, w.name)}>
                <div className="wl-img">{l ? <ListingPhoto l={l} /> : <div className="ph" />}</div>
                <b>{w.name}</b>
                <span className="muted small">
                  {w.ids.length} enregistré{w.ids.length > 1 ? 's' : ''}
                </span>
              </button>
            )
          })}
          {!wishlists.length && (
            <p className="muted">Vous n'avez pas encore de liste. Créez-en une.</p>
          )}
        </div>
      )}
      {!creating && (
        <button
          className="link small"
          onClick={() => {
            close()
            nav('/wishlists')
          }}
        >
          Voir mes favoris
        </button>
      )}
    </Modal>
  )
}

export function Toast() {
  const { toast } = useStore()
  return (
    <div className={toast ? 'toast' : 'sr-only'} role="status" aria-live="polite">
      {toast}
    </div>
  )
}
