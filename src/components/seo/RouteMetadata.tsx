import { useEffect } from 'react'
import { faqCategories } from '@/data/faq'
import { isSitePreview } from '@/config/release'
import { ROUTES } from '@/router/route-context'

const SITE_URL = 'https://defibrillateur.tn'
const OG_IMAGE = `${SITE_URL}/caroussel/image2.jpg`

type PageMetadata = {
  title: string
  description: string
  path: string
  robots: string
}

const pages: Record<string, PageMetadata> = {
  [ROUTES.home]: {
    title: 'Location de défibrillateurs en Tunisie dès 140 DT/mois | Defibrillateur.TN',
    description:
      'Location de défibrillateurs en Tunisie : DAE, armoire, signalétique, installation, maintenance et formation incluses dès 140 DT par mois.',
    path: '/',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  [ROUTES.faq]: {
    title: 'FAQ défibrillateur : location, installation et entretien | Defibrillateur.TN',
    description:
      'Réponses à vos questions sur la location de défibrillateurs en Tunisie : installation, entretien, formation, durée et réglementation.',
    path: '/faq',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  [ROUTES.quote]: {
    title: 'Demander un devis | Defibrillateur.TN',
    description: 'Demandez votre devis gratuit de location de défibrillateur en Tunisie.',
    path: '/devis',
    robots: 'noindex, nofollow',
  },
  [ROUTES.model]: {
    title: 'Armoire de défibrillateur en 3D | Defibrillateur.TN',
    description: 'Découvrez l’armoire de défibrillateur Defibrillateur.TN en trois dimensions.',
    path: '/modele-3d',
    robots: 'noindex, nofollow',
  },
}

function setMeta(selector: string, attribute: 'name' | 'property', value: string) {
  const name = selector.match(/="([^"]+)/)?.[1] ?? ''
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.append(element)
  }
  element.content = value
}

function plainText(value: string) {
  return value.replaceAll('**', '').replaceAll('==', '')
}

/** Met à jour les balises de la page SPA et ajoute le schéma FAQ sur `/faq`. */
export function RouteMetadata({ path }: { path: string }) {
  useEffect(() => {
    const page = pages[path] ?? pages[ROUTES.home]
    const url = `${SITE_URL}${page.path}`
    document.title = page.title
    setMeta('meta[name="description"]', 'name', page.description)
    setMeta('meta[name="robots"]', 'name', isSitePreview ? 'noindex, nofollow' : page.robots)
    setMeta('meta[property="og:title"]', 'property', page.title)
    setMeta('meta[property="og:description"]', 'property', page.description)
    setMeta('meta[property="og:url"]', 'property', url)
    setMeta('meta[property="og:image"]', 'property', OG_IMAGE)
    setMeta('meta[name="twitter:title"]', 'name', page.title)
    setMeta('meta[name="twitter:description"]', 'name', page.description)
    setMeta('meta[name="twitter:image"]', 'name', OG_IMAGE)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.append(canonical)
    }
    canonical.href = url

    const existingSchema = document.getElementById('faq-page-schema')
    if (path !== ROUTES.faq) {
      existingSchema?.remove()
      return
    }

    const entries = faqCategories.flatMap((category) => category.entries)
    const script = existingSchema instanceof HTMLScriptElement
      ? existingSchema
      : document.createElement('script')
    script.id = 'faq-page-schema'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: entries.map((entry) => ({
        '@type': 'Question',
        name: entry.question,
        acceptedAnswer: { '@type': 'Answer', text: plainText(entry.answer) },
      })),
    })
    if (!existingSchema) document.head.append(script)
  }, [path])

  return null
}
