/**
 * Contenu éditorial de la landing page.
 *
 * ATTENTION CLIENT : les chiffres médicaux ci-dessous sont des références
 * couramment citées en réanimation. Leur source est indiquée à côté de chacun ;
 * faites-les valider par votre référent médical avant mise en ligne.
 */

export type HeroSlide = {
  id: string
  src: string
  alt: string
  /** Ce que la photo illustre, en titre sur l'image. */
  title: string
  /** Une ligne sous le titre. */
  caption: string
  /** Où mène un clic sur la photo, et l'invitation qui le dit. */
  link: { label: string; href: string }
  /**
   * Point de la photo à garder dans le cadre (`object-position`). Le cadre est
   * plus large que haut : sans lui, une photo en portrait perdrait son sujet.
   */
  focus: string
}

/**
 * Photos qui défilent dans la moitié droite du hero, en plein cadre : une par
 * service inclus dans la location, chacune menant à la partie du site qui en
 * parle.
 *
 * Que des PHOTOS : les visuels « pack », couverts de texte, ne supportent pas
 * d'être recadrés. La première est la plus légère, c'est celle qui s'affiche
 * au chargement.
 */
export const heroSlides: HeroSlide[] = [
  {
    id: 'armoire',
    src: '/caroussel/image2.jpg',
    alt: 'Armoire murale ZOLL avec son défibrillateur et sa signalétique, posée sur un mur',
    title: 'Armoire murale',
    caption: 'Le défibrillateur protégé, visible et signalé.',
    link: { label: 'Voir les packs', href: '/#offres' },
    // Armoire et panneaux occupent le centre de la photo, du tiers au 70 %.
    focus: '52% 50%',
  },
  {
    id: 'installation',
    src: '/caroussel/installation.jpg',
    alt: 'Un technicien Cardio Life place le défibrillateur dans son armoire murale, à côté de la signalétique',
    title: 'Installation',
    caption: 'Posé chez vous par nos techniciens, au bon endroit.',
    link: { label: 'Demander une pose', href: '/devis' },
    // Le technicien et l'armoire occupent la moitié gauche de la photo.
    focus: '45% 40%',
  },
  {
    id: 'maintenance',
    src: '/caroussel/MAINTENANCE.png',
    alt: 'Armoire murale et défibrillateur Schiller posés sur une table avec leurs électrodes et leurs panneaux de fléchage DAE',
    title: 'Maintenance',
    caption: 'Électrodes, batterie, contrôles : toujours prêt.',
    link: { label: 'Comment on l’entretient', href: '/faq#installation' },
    // Armoire et appareil occupent le haut de la photo, du 20 au 90 %.
    focus: '55% 30%',
  },
  {
    id: 'formation',
    src: '/caroussel/image1.png',
    alt: 'Un collègue pratique un massage cardiaque dans un entrepôt, un défibrillateur posé à côté',
    title: 'Formation',
    caption: 'Vos équipes formées aux gestes qui sauvent.',
    link: { label: 'Les gestes qui sauvent', href: '/#sauver-une-vie' },
    focus: '45% 60%',
  },
]

export type Sector = {
  id: string
  label: string
  hint: string
}

/**
 * Secteurs de « Êtes-vous concerné ? ».
 *
 * Photo de chaque carte : `public/secteurs/<id>.webp` (ou `.jpg`, `.png`).
 * Tant qu'elle manque, la carte affiche l'icône du secteur à la place.
 */
export const sectors: Sector[] = [
  { id: 'ecoles', label: 'Écoles', hint: 'Élèves et profs' },
  { id: 'sport', label: 'Salles de sport', hint: 'Effort intense' },
  { id: 'restaurants', label: 'Restaurants', hint: 'Clients et équipe' },
  { id: 'hotels', label: 'Hôtels', hint: 'Touristes' },
  { id: 'entreprises', label: 'Entreprises', hint: 'Salariés' },
  { id: 'commerces', label: 'Commerces', hint: 'Forte affluence' },
  { id: 'sante', label: 'Cliniques', hint: 'Patients fragiles' },
  { id: 'usine', label: 'Usines', hint: 'Travail physique' },
]

export type RiskFactor = {
  id: string
  label: string
  /** Pourquoi ce facteur compte : affiché quand la case est cochée. */
  why: string
}

/**
 * Diagnostic « Êtes-vous concerné ? » : chaque facteur coché fait monter le
 * niveau de risque affiché.
 */
export const riskFactors: RiskFactor[] = [
  {
    id: 'passage',
    label: 'Vous recevez du public chaque jour',
    why: 'Plus il y a de passage, plus un arrêt cardiaque sur place devient probable.',
  },
  {
    id: 'affluence',
    label: 'Beaucoup de personnes présentes sur place',
    why: 'Plus il y a de monde réuni sur place, plus le risque d’un arrêt cardiaque augmente.',
  },
  {
    id: 'effort',
    label: 'Une activité physique a lieu sur place',
    why: 'Un effort intense peut déclencher un arrêt, même chez une personne jeune.',
  },
  {
    id: 'secours',
    label: 'Les secours mettent du temps à arriver',
    why: 'Sans choc dans les premières minutes, les chances de survie s’effondrent.',
  },
  {
    id: 'aucun',
    label: 'Vous n’avez pas encore de défibrillateur',
    why: 'Aujourd’hui, personne sur place ne pourrait délivrer le choc.',
  },
]

/** Annonce officielle du projet de loi. */
export const lawNews = {
  date: '4 juillet 2026',
  title: 'Un projet de loi pour des défibrillateurs dans les lieux publics',
  body: 'Le ministre de la Santé a annoncé à Sousse la préparation d’un texte visant à installer des défibrillateurs automatisés externes dans les lieux publics tunisiens.',
  source: {
    label: 'La Presse de Tunisie',
    href: 'https://www.lapresse.tn/2026/07/04/arrets-cardiaques-vers-linstallation-de-defibrillateurs-automatises-dans-les-lieux-publics-en-tunisie/',
  },
} as const

/**
 * Publication de sensibilisation du ministère de la Santé, deuxième actualité
 * de la bande du bas. Elle s'ouvre sur Facebook, dans un nouvel onglet.
 */
export const healthPost = {
  source: 'Ministère de la Santé',
  href: 'https://www.facebook.com/santetunisie.rns.tn/posts/pfbid02DnXQd1VuxLVBgfyRf2Xu6Wfdn8RjvDwpDELaKqKCmZYY4VBmFpk6USGazGCXhj9Ll',
} as const

/**
 * Vidéo témoignage de sauvetage réel (Brut / YouTube Shorts), troisième
 * actualité du bandeau de prévention en bas d'écran.
 */
export const rescueVideo = {
  source: 'Brut',
  href: 'https://youtube.com/shorts/8ncvN-HTd0E?si=OVPFvLoVm-5CsXlo',
} as const

export type Stat = {
  id: string
  prefix?: string
  /** Valeur animée par le compteur. */
  count: number
  suffix: string
  label: string
  /** Référence à fournir au client, non affichée. */
  source: string
}

export const stats: Stat[] = [
  {
    id: 'minute',
    prefix: '−',
    count: 10,
    suffix: ' %',
    label: 'de survie perdus par minute',
    source: 'European Resuscitation Council, recommandations 2021',
  },
  {
    id: 'survie',
    count: 70,
    suffix: ' %',
    label: 'de survie si le choc est immédiat',
    source: 'American Heart Association ; sante-tunisie.com',
  },
  {
    id: 'cerveau',
    count: 4,
    suffix: ' min',
    label: 'avant des lésions cérébrales',
    source: 'Consensus ILCOR sur l’arrêt cardio-respiratoire',
  },
  {
    id: 'age',
    count: 52,
    suffix: ' ans',
    label: 'âge moyen des victimes',
    source: 'Registre autopsique du nord de la Tunisie, 2010-2012 (Annales de Cardiologie)',
  },
]

/**
 * Chances de survie selon la minute où le choc est délivré.
 *
 * ESTIMATION, pas un relevé : la courbe applique la règle communément citée
 * d'environ −10 points de survie par minute sans défibrillation, à partir de
 * 90 % la première minute. À faire valider par votre référent médical, ou à
 * remplacer par des données publiées.
 */
export const survivalByMinute = [
  { minute: 1, survival: 90 },
  { minute: 2, survival: 80 },
  { minute: 3, survival: 70 },
  { minute: 4, survival: 60 },
  { minute: 5, survival: 50 },
  { minute: 6, survival: 40 },
  { minute: 7, survival: 30 },
  { minute: 8, survival: 20 },
  { minute: 9, survival: 10 },
  { minute: 10, survival: 0 },
]

export type RescueStep = {
  id: string
  title: string
  /** Mots importants marqués : `**appuyé**`, `==surligné==` (voir `RichText`). */
  body: string
  /**
   * Fond de l'illustration, relevé sur son pourtour. La case image de la carte
   * le reprend : le dessin s'y fond au lieu d'être posé sur un gris étranger.
   */
  background: string
  /** Photo de repli tant que `public/etapes/<id>` n'existe pas. */
  fallbackImage?: string
}

export const rescueSteps: RescueStep[] = [
  {
    id: 'reconnaitre',
    title: 'Reconnaître l’arrêt',
    body: 'La personne **s’effondre**, ==ne répond pas==, ==ne réagit pas== et ==ne respire pas==.',
    background: '#fff6db',
  },
  {
    id: 'alerter',
    title: 'Appeler le 190',
    body: 'Alertez le **SAMU** au ==190==, mettez le haut-parleur et envoyez quelqu’un ==chercher le défibrillateur==.',
    background: '#fff6db',
  },
  {
    id: 'masser',
    title: 'Masser sans s’arrêter',
    body: 'Mains au centre de la poitrine, bras tendus : ==appuyez fort et vite==, **sans jamais vous arrêter** jusqu’à l’arrivée du défibrillateur.',
    background: '#fff6db',
  },
  {
    id: 'defibriller',
    title: 'Défibriller',
    body: 'Allumez l’appareil et collez les électrodes : il **analyse le cœur**, ==délivre le choc== si nécessaire et vous ==guide à la voix==.',
    background: '#eb463c',
  },
]

