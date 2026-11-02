export const CURRENCY = 'DT'

/**
 * Boutique d'achat du groupe, proposée à qui préfère posséder l'appareil.
 *
 * Les couleurs sont celles de sa nouvelle charte, le bleu #2563eb, même si le
 * logo est resté orange. Ce bleu tient 5,17:1 sous du blanc : il porte le
 * bouton tel quel, et un cran plus foncé au survol.
 */
export const purchaseSite = {
  label: 'Cardiolife.tn',
  href: 'https://cardiolife.tn',
  logo: '/logo-cardiolife.jpg',
  brand: '#2563eb',
  brandDeep: '#2563eb',
  brandDeeper: '#1d4ed8',
}

export type PackFeature = {
  /** Clé d'icône, associée dans `OffersSection`. */
  icon: string
  label: string
  /** `false` : la ligne s'affiche barrée, pour que la différence se voie. */
  included: boolean
}

export type PackTerm = {
  /** Durée d'engagement, en mois. */
  months: number
  /** Loyer mensuel pour cette durée : plus on s'engage, moins on paie. */
  monthly: number
}

export type Pack = {
  id: string
  /** Nom commercial de la formule. */
  name: string
  /** Modèle loué : c'est LUI qui distingue les trois packs. */
  device: string
  /** « Semi-automatique » ou « Entièrement automatique ». */
  deviceType: string
  /** Une ligne : pour qui, et ce qui le caractérise. */
  summary: string
  /** Durées proposées, de la plus courte à la plus longue. */
  terms: PackTerm[]
  /** Mise en avant visuelle ; un seul pack la porte. */
  isPopular?: boolean
  /** Visuels essayés dans l'ordre : le premier trouvé s'affiche. */
  images: string[]
  features: PackFeature[]
}

/**
 * Ce que TOUS les packs comprennent — dit une seule fois, sous les cartes,
 * plutôt que répété trois fois dans les listes.
 */
export const packIncludes = [
  { icon: 'cabinet', label: 'Armoire murale et signalétique' },
  { icon: 'battery', label: 'Électrodes et batterie' },
  { icon: 'install', label: 'Installation et mise en service' },
  { icon: 'maintenance', label: 'Maintenance et contrôles réguliers' },
  { icon: 'replace', label: 'Intervention sous 72 h' },
  { icon: 'support', label: 'Assistance téléphonique' },
]

/**
 * Les trois formules de location.
 *
 * TODO CLIENT — À VALIDER AVANT MISE EN LIGNE :
 *   - les tarifs et les durées d'engagement ci-dessous sont des ordres de
 *     grandeur, pas votre grille ; chaque pack propose trois durées, et le
 *     loyer baisse à mesure qu'on s'engage ;
 *   - vérifiez que les trois modèles cités sont bien ceux que vous louez, et
 *     que chaque caractéristique cochée correspond à la fiche technique du
 *     fabricant (langues, assistance au massage, suivi connecté) ;
 *   - les visuels vivent dans `public/packs/`, nommés d'après l'identifiant du
 *     pack (`essentiel`, `confort`, `premium`), en `.webp`, `.jpg` ou `.png`.
 *     Le nom doit être EN MINUSCULES : la casse est ignorée sous Windows, mais
 *     pas par le serveur qui les servira.
 */
export const packs: Pack[] = [
  {
    id: 'essentiel',
    name: 'Essentiel',
    device: 'Mindray BeneHeart C2',
    deviceType: 'Semi-automatique',
    summary: 'Un appareil simple, prêt à l’emploi.',
    terms: [
      { months: 24, monthly: 180 },
      { months: 36, monthly: 160 },
      { months: 48, monthly: 140 },
    ],
    images: ['/packs/essentiel.webp', '/packs/essentiel.jpg', '/packs/essentiel.png'],
    features: [
      { icon: 'cpr', label: 'Capteur RCP intégré', included: false },
      { icon: 'voice', label: 'Guidage vocal en français', included: true },
      { icon: 'training', label: 'Formation jusqu’à 10 personnes', included: true },
      { icon: 'languages', label: 'Guidage multilingue (arabe, anglais)', included: false },
      { icon: 'connected', label: 'Suivi connecté de l’appareil', included: false },
    ],
  },
  {
    id: 'confort',
    name: 'Confort',
    device: 'ZOLL AED Plus',
    deviceType: 'Semi-automatique',
    summary: 'Il corrige le massage cardiaque.',
    terms: [
      { months: 24, monthly: 235 },
      { months: 36, monthly: 210 },
      { months: 48, monthly: 190 },
    ],
    isPopular: true,
    images: ['/packs/confort.webp', '/packs/confort.jpg', '/packs/confort.png'],
    features: [
      { icon: 'cpr', label: 'Capteur RCP intégré', included: true },
      { icon: 'voice', label: 'Guidage vocal en français', included: true },
      { icon: 'training', label: 'Formation jusqu’à 15 personnes', included: true },
      { icon: 'languages', label: 'Guidage multilingue (arabe, anglais)', included: true },
      { icon: 'connected', label: 'Suivi connecté de l’appareil', included: false },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    device: 'Powerheart G5',
    deviceType: 'Entièrement automatique',
    summary: 'L\'appareil fait tout.',
    terms: [
      { months: 24, monthly: 305 },
      { months: 36, monthly: 275 },
      { months: 48, monthly: 245 },
    ],
    images: ['/packs/premium.webp', '/packs/premium.jpg', '/packs/premium.png'],
    features: [
      { icon: 'cpr', label: 'Capteur RCP intégré', included: true },
      { icon: 'voice', label: 'Guidage vocal en français', included: true },
      { icon: 'training', label: 'Formation jusqu’à 25 personnes', included: true },
      { icon: 'languages', label: 'Guidage multilingue (arabe, anglais)', included: true },
      { icon: 'connected', label: 'Suivi connecté de l’appareil', included: true },
    ],
  },
]

/**
 * Prix d'appel affiché en tête de page et dans l'appel final : le loyer
 * mensuel le plus bas de toute la grille, CALCULÉ pour ne jamais diverger.
 */
export const HEADLINE_PRICE = Math.min(
  ...packs.flatMap((pack) => pack.terms.map((term) => term.monthly)),
)

/** Durée mise en avant à l'ouverture : la plus longue, donc la moins chère. */
export function defaultTermIndex(pack: Pack) {
  return pack.terms.length - 1
}

/**
 * Tarif de référence d'un pack : celui de l'engagement le plus court.
 *
 * C'est lui qu'on barre quand le visiteur allonge son engagement — la remise
 * se voit alors, au lieu d'un prix qui change sans qu'on sache par rapport à
 * quoi.
 */
export function basePrice(pack: Pack) {
  return Math.max(...pack.terms.map((term) => term.monthly))
}
