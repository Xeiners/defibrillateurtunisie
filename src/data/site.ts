/**
 * Source unique de vérité pour l'identité et les libellés d'action.
 *
 * Les libellés de CTA vivent ici pour garantir qu'une même intention porte
 * toujours le même mot sur tout le site (navigation, hero, packs, footer).
 */

export const site = {
  /** Nom de domaine, écrit tel quel partout. */
  name: 'Defibrillateur.TN',
  wordmark: { lead: 'Defibrillateur', trail: '.TN' },
  /** TODO client : raison sociale enregistrée (forme juridique comprise). */
  legalName: 'Defibrillateur.TN',
  baseline: 'Location de défibrillateurs partout en Tunisie',
} as const

export const actions = {
  /** Page de devis. Les liens internes sont interceptés par le routeur. */
  quote: { label: 'Demander un devis gratuit', short: 'Devis gratuit', href: '/devis' },
  /** Ancre de l'accueil : préfixée par `/` pour fonctionner aussi depuis /devis. */
  offers: { label: 'Voir nos packs', href: '/#offres' },
} as const

export type Studio = {
  name: string
  /** Vide = signature non cliquable. */
  url: string
}

export const studio: Studio = {
  name: 'KomoDev',
  url: 'mailto:komo.devpro@gmail.com',
}

export type Contact = {
  email: string
  /** Vide tant que le client n'a pas fourni le numéro : le bloc ne s'affiche pas. */
  phone: string
  /** Second numéro, affiché dans le pied de page ; vide : la ligne disparaît. */
  phoneAlt: string
  city: string
}

export const contact: Contact = {
  // TODO client : confirmer le domaine réel.
  email: 'contact@defib.tn',
  phone: '53 629 252',
  phoneAlt: '31 119 719',
  city: 'Tunis, Tunisie',
}

/**
 * Les numéros sont saisis au format local ; l'affichage et le lien d'appel
 * ajoutent l'indicatif de la Tunisie, +216, pour qu'ils fonctionnent aussi
 * depuis un téléphone étranger.
 */
export const formatPhone = (phone: string) => `+216 ${phone}`
export const telHref = (phone: string) => `tel:+216${phone.replace(/\s/g, '')}`
export const phoneHref = telHref(contact.phone)

export type SocialLink = { id: string; label: string; href: string }

export const socialLinks: SocialLink[] = [
  { id: 'linkedin', label: 'LinkedIn', href: '' },
  { id: 'facebook', label: 'Facebook', href: '' },
]

export type CabinetModelVariant = 'bag' | 'bare'

/** Armoire murale en 3D, présentée dans la section des packs. */
export const cabinetModel = {
  src: '/aed-wall-cabinet.glb',
  bareSrc: '/aed-wall-cabinet-sans-housse.glb',
  alt: 'Armoire murale Defibrillateur.TN avec son défibrillateur, manipulable en trois dimensions',
} as const
