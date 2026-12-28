// Données de démonstration. Les logements de particuliers sont fictifs.
// Les hôtels sont de vrais établissements de Lubumbashi : nom, catégorie et équipements tirés de sources publiques
// (Accor, Tripadvisor, déc. 2026). Prix = estimations à confirmer. Pas de photos ni d'avis inventés pour eux.

export type User = {
  id: string
  name: string
  city: string
  joined: number
  bio: string
  superhost?: boolean
  languages: string[]
  work?: string
  seed: number
  hotel?: boolean
}
export type Review = {
  id: string
  listingId: string
  authorId: string
  date: string
  rating: number
  text: string
}
export type Listing = {
  id: string
  title: string
  city: string
  area: string
  country: string
  type: string
  category: string
  lat: number
  lng: number
  price: number
  cleaning: number
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: string[]
  hostId: string
  description: string
  seed: number
  instant: boolean
  guestFav: boolean
  booked: string[]
  minNights: number
  cancellation: 'flexible' | 'moderate' | 'strict'
  checkIn: string
  checkOut: string
  hotel?: { stars?: number; rooms?: number; source: string }
  photos?: string[] // photos importées par l'hôte (data URL, réduites)
}

export const CATEGORIES = [
  { id: 'hotels', label: 'Hôtels' },
  { id: 'tendance', label: 'Tendance' },
  { id: 'centre', label: 'Centre-ville' },
  { id: 'piscine', label: 'Piscines' },
  { id: 'villas', label: 'Villas' },
  { id: 'golf', label: 'Golf' },
  { id: 'lac', label: 'Bord de lac' },
  { id: 'affaires', label: "Voyage d'affaires" },
  { id: 'design', label: 'Design' },
  { id: 'nature', label: 'Nature' },
  { id: 'chambres', label: 'Chambres' },
  { id: 'long', label: 'Long séjour' },
] as const

export const AMENITIES: Record<string, string> = {
  wifi: 'Wi-Fi',
  kitchen: 'Cuisine',
  parking: 'Parking gratuit sur place',
  pool: 'Piscine',
  ac: 'Climatisation',
  washer: 'Lave-linge',
  tv: 'Télévision',
  workspace: 'Espace de travail',
  generator: 'Groupe électrogène',
  water: "Réservoir d'eau",
  guard: 'Gardien 24 h/24',
  garden: 'Jardin',
  bbq: 'Barbecue',
  breakfast: 'Petit-déjeuner',
  gym: 'Salle de sport',
  pets: 'Animaux acceptés',
  smoke: 'Détecteur de fumée',
  firstaid: 'Kit de premiers secours',
  hotwater: 'Eau chaude',
  view: 'Vue panoramique',
  restaurant: 'Restaurant',
  bar: 'Bar',
  meeting: 'Salle de réunion',
  tennis: 'Courts de tennis',
  spa: 'Bien-être et massages',
  golf: 'Accès au golf',
}

// Coordonnées approximatives des quartiers
export const QUARTIERS: [string, number, number, string][] = [
  ['Golf', -11.655, 27.47, 'Lubumbashi'],
  ['Centre-ville', -11.664, 27.479, 'Lubumbashi'],
  ['Bel-Air', -11.645, 27.46, 'Lubumbashi'],
  ['Quartier Industriel', -11.68, 27.47, 'Lubumbashi'],
  ['Kenya', -11.69, 27.49, 'Lubumbashi'],
  ['Kampemba', -11.66, 27.51, 'Lubumbashi'],
  ['Makomeno', -11.672, 27.492, 'Lubumbashi'],
  ['Gambela', -11.676, 27.458, 'Lubumbashi'],
  ['Ruashi', -11.625, 27.53, 'Lubumbashi'],
  ['Annexe', -11.6, 27.45, 'Lubumbashi'],
  ['Katuba', -11.7, 27.44, 'Lubumbashi'],
  ['Lac Kipopo', -11.56, 27.36, 'Lubumbashi'],
  ['Centre-ville', -10.716, 25.472, 'Kolwezi'],
  ['Manika', -10.705, 25.495, 'Kolwezi'],
  ['Dilala', -10.73, 25.45, 'Kolwezi'],
  ['Route de Likasi', -10.76, 25.51, 'Kolwezi'],
]
export const CITIES_LIST = ['Lubumbashi', 'Kolwezi']

export const USERS: User[] = [
  {
    id: 'u1',
    name: 'Mireille',
    city: 'Lubumbashi, RDC',
    joined: 2019,
    bio: "Architecte d'intérieur, j'adore accueillir des voyageurs dans des maisons pensées pour le calme.",
    superhost: true,
    languages: ['Français', 'Swahili', 'Anglais'],
    work: 'Architecte',
    seed: 3,
  },
  {
    id: 'u2',
    name: 'Patrick',
    city: 'Lubumbashi, RDC',
    joined: 2020,
    bio: 'Entrepreneur et passionné de musique. Je vous recommanderai les meilleurs restaurants de la ville.',
    languages: ['Français', 'Swahili', 'Lingala'],
    work: 'Entrepreneur',
    seed: 7,
  },
  {
    id: 'u3',
    name: 'Amani',
    city: 'Lubumbashi, RDC',
    joined: 2018,
    bio: 'Née à Bel-Air, je partage la maison familiale depuis six ans.',
    superhost: true,
    languages: ['Swahili', 'Français', 'Anglais'],
    seed: 11,
  },
  {
    id: 'u4',
    name: 'Thomas',
    city: 'Lubumbashi, RDC',
    joined: 2017,
    bio: "Photographe. Mon loft du centre-ville est mon atelier quand il n'est pas le vôtre.",
    languages: ['Français', 'Anglais'],
    work: 'Photographe',
    seed: 13,
  },
  {
    id: 'u5',
    name: 'Nathalie',
    city: 'Lubumbashi, RDC',
    joined: 2021,
    bio: 'Cuisinière passionnée et hôte attentive.',
    superhost: true,
    languages: ['Français', 'Swahili'],
    seed: 17,
  },
  {
    id: 'u6',
    name: 'Joseph',
    city: 'Lubumbashi, RDC',
    joined: 2022,
    bio: 'Ingénieur minier à la retraite, je loue la maison familiale à Golf.',
    languages: ['Français', 'Swahili'],
    work: 'Ingénieur',
    seed: 19,
  },
  {
    id: 'u7',
    name: 'Sarah',
    city: 'Lubumbashi, RDC',
    joined: 2016,
    bio: 'Je rénove des maisons anciennes du centre depuis dix ans.',
    superhost: true,
    languages: ['Français', 'Anglais'],
    seed: 23,
  },
  {
    id: 'u8',
    name: 'Éric',
    city: 'Lubumbashi, RDC',
    joined: 2019,
    bio: "Amoureux du lac Kipopo, j'y accueille les voyageurs le week-end.",
    languages: ['Français', 'Swahili'],
    seed: 29,
  },
]

const NAMES = [
  'Maison lumineuse avec jardin tropical',
  'Villa contemporaine et piscine privée',
  'Appartement calme près du centre',
  'Suite avec vue sur le lac Kipopo',
  'Maison en bois au bord du lac',
  "Loft d'artiste sous les toits",
  'Maison coloniale aux carreaux bleus',
  'Villa face au golf',
  "Studio design pour voyageurs d'affaires",
  'Maison familiale avec terrasse',
  'Chambre douce dans une villa partagée',
  'Pavillon cuivré entre les manguiers',
  'Duplex moderne avec groupe électrogène',
  'Ferme rénovée à la sortie de la ville',
  'Penthouse panoramique',
  'Petite maison verte et potager',
  'Villa malachite et grand salon',
  'Appartement au cœur de la ville',
  "Maison d'ingénieur avec jardin",
  'Résidence avec piscine et gardien',
  'Résidence sécurisée avec gardien',
  'Écolodge en pleine nature',
  'Maison coloniale restaurée',
  'Studio cosy près du marché',
]
const CATS = [
  'tendance',
  'centre',
  'piscine',
  'villas',
  'lac',
  'golf',
  'affaires',
  'design',
  'nature',
  'chambres',
  'long',
]
const AM_KEYS = Object.keys(AMENITIES).filter(
  k => !['restaurant', 'bar', 'meeting', 'tennis', 'spa', 'golf'].includes(k),
)

function rng(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}
function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export { iso }

function bookedDates(r: () => number) {
  const today = new Date()
  const out: string[] = []
  for (let k = 0; k < 6; k++) {
    const start = Math.floor(r() * 80) + 3
    const len = 2 + Math.floor(r() * 4)
    for (let j = 0; j < len; j++) {
      const d = new Date(today)
      d.setDate(d.getDate() + start + j)
      out.push(iso(d))
    }
  }
  return out
}

const HOMES: Listing[] = NAMES.map((title, i) => {
  const r = rng(i + 5)
  const q =
    i >= 18
      ? QUARTIERS[12 + (i % 3)]
      : /lac|Lac/.test(title)
        ? QUARTIERS[11]
        : /golf/.test(title)
          ? QUARTIERS[0]
          : /centre|ville|marché|Loft/.test(title)
            ? QUARTIERS[1]
            : QUARTIERS[i % 11]
  const type = /Chambre/.test(title)
    ? 'Chambre privée'
    : /Villa/.test(title)
      ? 'Villa'
      : /Chalet|bois/.test(title)
        ? 'Cabane'
        : /Loft/.test(title)
          ? 'Loft'
          : /Appartement|Studio|Penthouse|Duplex/.test(title)
            ? 'Appartement'
            : /Ferme/.test(title)
              ? 'Ferme'
              : 'Maison'
  const bedrooms = type === 'Chambre privée' ? 1 : 1 + Math.floor(r() * 4)
  const am = AM_KEYS.filter(() => r() > 0.45)
  const cat = /lac|Lac/.test(title)
    ? 'lac'
    : /golf/.test(title)
      ? 'golf'
      : /piscine/.test(title)
        ? 'piscine'
        : /Ferme|potager|Écolodge/.test(title)
          ? 'nature'
          : /design|Loft|Penthouse|affaires/.test(title)
            ? /affaires/.test(title)
              ? 'affaires'
              : 'design'
            : /Chambre/.test(title)
              ? 'chambres'
              : /Villa/.test(title)
                ? 'villas'
                : /centre|ville|marché/.test(title)
                  ? 'centre'
                  : CATS[i % CATS.length]
  const lat = q[1] + (r() - 0.5) * 0.02,
    lng = q[2] + (r() - 0.5) * 0.02
  const price = Math.round((35 + r() * 220) / 5) * 5,
    cleaning = Math.round(10 + r() * 30)
  r() // ancien tirage de la note (la note vient désormais des avis) : conservé pour que les données de démo restent identiques
  return {
    id: 'l' + (i + 1),
    title,
    city: q[3],
    area: q[0],
    country: 'RDC',
    type,
    category: cat,
    lat,
    lng,
    price,
    cleaning,
    guests: bedrooms * 2,
    bedrooms,
    beds: bedrooms + Math.floor(r() * 2),
    baths: Math.max(1, Math.floor(bedrooms / 1.5)),
    amenities: Array.from(
      new Set([
        'wifi',
        'smoke',
        'hotwater',
        'generator',
        ...am,
        ...(cat === 'piscine' ? ['pool'] : []),
      ]),
    ),
    hostId: 'u' + ((i % 8) + 1),
    description: `Bienvenue dans ce logement situé à ${q[0]}, ${q[3]}. L'espace a été pensé pour se reposer : lumière naturelle, literie de qualité et une cuisine équipée pour préparer vos repas.\n\nLe quartier est sûr et proche des commerces. Nous vous accueillons personnellement à votre arrivée et restons joignables pendant tout le séjour.\n\nIdéal pour les familles, les couples et les voyageurs d'affaires.`,
    seed: i * 7 + 3,
    instant: r() > 0.4,
    guestFav: r() > 0.6,
    booked: bookedDates(r),
    minNights: 1 + Math.floor(r() * 3),
    cancellation: (['flexible', 'moderate', 'strict'] as const)[i % 3],
    checkIn: '15:00',
    checkOut: '11:00',
  }
})

// Grands hôtels de Lubumbashi et Kolwezi (faits publics ; prix « à partir de » estimés, à confirmer avec chaque hôtel)
const HOTEL_DATA: {
  name: string
  city?: string
  area: string
  stars?: number
  rooms?: number
  price: number
  am: string[]
  desc: string
  source: string
}[] = [
  {
    name: 'Pullman Lubumbashi Grand Karavia',
    area: 'Golf',
    stars: 5,
    rooms: 197,
    price: 250,
    am: [
      'pool',
      'bar',
      'restaurant',
      'tennis',
      'spa',
      'golf',
      'parking',
      'wifi',
      'breakfast',
      'ac',
      'meeting',
    ],
    desc: 'Hôtel haut de gamme du groupe Accor, entouré de jardins, à environ cinq minutes du centre-ville. Piscine extérieure avec bar, restaurant La Bonne Table en terrasse, Habana Bar, courts de tennis, espace bien-être et accès direct au club de golf.',
    source: 'Accor (all.accor.com), Tripadvisor',
  },
  {
    name: 'Novotel Lubumbashi',
    area: 'Golf',
    stars: 4,
    price: 190,
    am: ['pool', 'bar', 'restaurant', 'gym', 'wifi', 'breakfast', 'ac', 'meeting', 'golf'],
    desc: "Hôtel moderne du groupe Accor dans le quartier du Golf. Piscine et bar sur le toit (Xpressions), brasserie à cuisine ouverte, coffee bar, salle de sport. Le golf est accessible à pied. Adapté aux familles (lits d'appoint, menu enfant).",
    source: 'Accor (all.accor.com), Tripadvisor',
  },
  {
    name: 'Hôtel Lubumbashi (Golf)',
    area: 'Golf',
    price: 140,
    am: ['pool', 'breakfast', 'restaurant', 'wifi', 'ac', 'parking'],
    desc: 'Hôtel du quartier Golf avec piscine, petit-déjeuner inclus.',
    source: 'Tripadvisor',
  },
  {
    name: 'Bougainvilla Boutique Hotel',
    area: 'Centre-ville',
    stars: 4,
    price: 150,
    am: ['pool', 'restaurant', 'wifi', 'ac', 'breakfast'],
    desc: 'Hôtel-boutique quatre étoiles avec piscine et restaurant.',
    source: 'Tripadvisor, Booking.com',
  },
  {
    name: 'The Big 5 Hotel, Lodge & Centre',
    area: 'Centre-ville',
    stars: 3.5,
    price: 120,
    am: ['pool', 'breakfast', 'generator', 'restaurant', 'wifi', 'meeting'],
    desc: 'Hôtel, lodge et centre de conférence avec espace piscine, petit-déjeuner inclus et groupe électrogène.',
    source: 'Tripadvisor, Hotels.com',
  },
  {
    name: 'Rift Congo Hotel',
    area: 'Centre-ville',
    stars: 4,
    price: 130,
    am: ['breakfast', 'wifi', 'ac', 'restaurant'],
    desc: 'Hôtel quatre étoiles, petit-déjeuner inclus.',
    source: 'Tripadvisor',
  },
  {
    name: 'Hotel Planet Hollybum',
    area: 'Centre-ville',
    stars: 4,
    price: 110,
    am: ['pool', 'wifi', 'restaurant', 'parking', 'guard'],
    desc: 'Hôtel avec piscine, Wi-Fi gratuit, restaurant et parking sécurisé.',
    source: 'Tripadvisor, Booking.com',
  },
  {
    name: 'La Belle The Business Hotel',
    area: 'Centre-ville',
    price: 110,
    am: ['breakfast', 'wifi', 'workspace', 'meeting', 'ac'],
    desc: "Hôtel orienté voyageurs d'affaires, petit-déjeuner inclus.",
    source: 'Tripadvisor',
  },
  {
    name: 'Hôtel La Source Lubumbashi',
    area: 'Centre-ville',
    price: 95,
    am: ['pool', 'breakfast', 'meeting', 'wifi'],
    desc: 'Hôtel avec piscine, petit-déjeuner et salle de conférence.',
    source: 'Tripadvisor',
  },
  {
    name: 'The Riverside Hotel',
    area: 'Centre-ville',
    stars: 3,
    price: 90,
    am: ['pool', 'breakfast', 'bar', 'wifi'],
    desc: 'Hôtel trois étoiles avec piscine, petit-déjeuner, et bar avec musique live.',
    source: 'Tripadvisor',
  },
  {
    name: 'Hotel Sky Lodge',
    area: 'Centre-ville',
    stars: 3,
    price: 80,
    am: ['pool', 'restaurant', 'generator', 'wifi'],
    desc: 'Hôtel trois étoiles avec piscine, restaurant, groupe électrogène et Wi-Fi.',
    source: 'Tripadvisor',
  },
  {
    name: 'Complexe La Plage et Résidence',
    area: 'Centre-ville',
    price: 85,
    am: ['restaurant', 'bar', 'wifi'],
    desc: 'Complexe hôtelier et résidence avec plusieurs restaurants.',
    source: 'Tripadvisor',
  },
  {
    name: 'Novotel Kolwezi',
    city: 'Kolwezi',
    area: 'Route de Likasi',
    stars: 4,
    rooms: 116,
    price: 180,
    am: [
      'pool',
      'gym',
      'spa',
      'restaurant',
      'bar',
      'meeting',
      'wifi',
      'parking',
      'ac',
      'breakfast',
    ],
    desc: "Premier Novotel de Kolwezi, sur la route de Likasi, à environ 7 minutes de l'aéroport. Bungalows dans la verdure et bâtiment contemporain, piscine, salle de sport, sauna, trois restaurants, bar et trois salles de réunion.",
    source: 'Accor (all.accor.com)',
  },
  {
    name: 'Kampi Ya Boma',
    city: 'Kolwezi',
    area: 'Centre-ville',
    stars: 3,
    price: 120,
    am: ['pool', 'restaurant', 'breakfast', 'wifi'],
    desc: 'Hôtel trois étoiles, petit-déjeuner inclus. Restaurant de cuisine française, indienne, chinoise et congolaise, avec service autour de la piscine.',
    source: 'Tripadvisor, Booking.com',
  },
  {
    name: 'Hotel Moon Palace Kolwezi',
    city: 'Kolwezi',
    area: 'Centre-ville',
    stars: 3,
    price: 100,
    am: ['breakfast', 'wifi', 'ac'],
    desc: 'Hôtel trois étoiles, petit-déjeuner inclus.',
    source: 'Tripadvisor, Booking.com',
  },
  {
    name: 'Le Manguier Hotel',
    city: 'Kolwezi',
    area: 'Centre-ville',
    price: 95,
    am: ['breakfast', 'wifi'],
    desc: 'Hôtel avec petit-déjeuner inclus.',
    source: 'Tripadvisor',
  },
  {
    name: 'Town Lodge Executive by Colibri',
    city: 'Kolwezi',
    area: 'Manika',
    price: 110,
    am: ['breakfast', 'wifi', 'workspace', 'meeting'],
    desc: 'Hôtel de la marque Colibri, petit-déjeuner inclus.',
    source: 'Tripadvisor',
  },
  {
    name: 'Colibri Inn Hotel',
    city: 'Kolwezi',
    area: 'Manika',
    price: 85,
    am: ['breakfast', 'wifi'],
    desc: 'Hôtel avec petit-déjeuner inclus.',
    source: 'Tripadvisor',
  },
]

const HOTELS: Listing[] = HOTEL_DATA.map((h, i) => {
  const r = rng(i + 101)
  const city = h.city ?? 'Lubumbashi'
  const q = QUARTIERS.find(x => x[0] === h.area && x[3] === city)!
  return {
    id: 'h' + (i + 1),
    title: h.name,
    city,
    area: h.area,
    country: 'RDC',
    type: 'Hôtel',
    category: 'hotels',
    lat: q[1] + (r() - 0.5) * 0.015,
    lng: q[2] + (r() - 0.5) * 0.015,
    price: h.price,
    cleaning: 0,
    guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    amenities: Array.from(new Set(['smoke', 'hotwater', ...h.am])),
    hostId: 'hotel' + (i + 1),
    description:
      h.desc +
      "\n\nPrix « à partir de » estimé par AtlasBNB, à confirmer avec l'hôtel. Les photos officielles seront ajoutées avec l'accord de l'établissement.",
    seed: 200 + i * 5,
    instant: false,
    guestFav: false,
    booked: [],
    minNights: 1,
    cancellation: 'moderate',
    checkIn: '14:00',
    checkOut: '12:00',
    hotel: { stars: h.stars, rooms: h.rooms, source: h.source },
  }
})

export const LISTINGS: Listing[] = [...HOTELS, ...HOMES]

const REVIEW_TEXTS = [
  "Logement impeccable, exactement comme sur les photos. L'hôte a été très réactif.",
  'Séjour parfait. Le quartier est calme et le lit très confortable. Je reviendrai !',
  "Très bon accueil, on s'est sentis comme à la maison. Petit bémol sur le Wi-Fi un peu lent.",
  "Superbe vue et décoration soignée. L'arrivée autonome était très pratique.",
  'Propre, bien situé, hôte aux petits soins. Je recommande sans hésiter.',
  'Nous avons passé une semaine merveilleuse en famille. Les enfants ont adoré le jardin.',
  'Endroit magnifique, plus grand que prévu. Le groupe électrogène nous a sauvés pendant une coupure.',
]
// Avis de démonstration datés par rapport à aujourd'hui (« novembre 2026 » figé vieillirait mal)
function monthsAgo(n: number) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - n)
  return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}
const REVIEWERS = [
  'Grâce',
  'Daniel',
  'Fatou',
  'Kevin',
  'Laura',
  'Moïse',
  'Chantal',
  'Ibrahim',
  'Sarah',
  'Jean-Paul',
  'Aïcha',
  'Marc',
]
export const REVIEWS: Review[] = HOMES.flatMap((l, i) =>
  Array.from({ length: 4 + (i % 5) }, (_, k) => ({
    id: `r${i}_${k}`,
    listingId: l.id,
    authorId: REVIEWERS[(i + k) % REVIEWERS.length],
    date: monthsAgo([1, 2, 3, 4, 6, 8][k % 6]),
    rating: k % 4 === 3 ? 4 : 5,
    text: REVIEW_TEXTS[(i * 3 + k) % REVIEW_TEXTS.length],
  })),
)

export const HELP = [
  {
    id: 'annuler',
    cat: 'Voyageurs',
    title: 'Annuler une réservation',
    body: "Ouvrez Voyages, choisissez la réservation puis « Annuler ». Le montant remboursé dépend des conditions d'annulation de l'hôte : Flexible (remboursement intégral jusqu'à 24 h avant l'arrivée), Modérée (jusqu'à 5 jours avant) ou Stricte (50 % jusqu'à 7 jours avant).",
  },
  {
    id: 'payer',
    cat: 'Voyageurs',
    title: 'Moyens de paiement acceptés',
    body: "AtlasBNB accepte les cartes bancaires et, bientôt, le paiement mobile (M-Pesa, Orange Money, Airtel Money). Le montant n'est versé à l'hôte que 24 h après votre arrivée.",
  },
  {
    id: 'contacter',
    cat: 'Voyageurs',
    title: 'Contacter un hôte avant de réserver',
    body: "Sur la fiche du logement, cliquez sur « Contacter l'hôte ». Votre message arrive dans sa messagerie et vous recevrez sa réponse dans Messages.",
  },
  {
    id: 'frais',
    cat: 'Voyageurs',
    title: 'Comprendre les frais de service',
    body: "Les frais de service voyageur (12 %) couvrent le fonctionnement de la plateforme, l'assistance 24 h/24 et la protection des paiements.",
  },
  {
    id: 'publier',
    cat: 'Hôtes',
    title: 'Publier votre premier logement',
    body: 'Cliquez sur « Devenir hôte », puis suivez les étapes : type de logement, emplacement, capacités, équipements, photos, titre, description et prix. Votre annonce est publiée immédiatement.',
  },
  {
    id: 'calendrier',
    cat: 'Hôtes',
    title: 'Gérer votre calendrier et vos prix',
    body: 'Dans Espace hôte > Calendrier, sélectionnez des dates pour les bloquer ou appliquer un prix différent (week-ends, fêtes, saison haute).',
  },
  {
    id: 'versements',
    cat: 'Hôtes',
    title: 'Recevoir vos versements',
    body: "Ajoutez un mode de versement dans Compte > Paiements. Les versements partent 24 h après l'arrivée du voyageur, moins 3 % de frais hôte.",
  },
  {
    id: 'securite',
    cat: 'Sécurité',
    title: 'Voyager en sécurité',
    body: "Communiquez et payez toujours via AtlasBNB. Ne transférez jamais d'argent directement à un hôte. En cas d'urgence, contactez les services locaux puis notre équipe.",
  },
  {
    id: 'identite',
    cat: 'Compte',
    title: 'Vérifier votre identité',
    body: "Dans Compte > Connexion et sécurité, ajoutez une pièce d'identité officielle. La vérification renforce la confiance des hôtes.",
  },
]
