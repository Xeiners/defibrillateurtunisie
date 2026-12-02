import { useEffect, useRef, useState } from 'react'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { contact, site } from '@/data/site'

type ComingSoonPageProps = {
  onUnlock: () => void
}

/**
 * Écran de prépublication. Cinq clics sur le mot-symbole ouvrent le site
 * pendant la visite en cours.
 */
export function ComingSoonPage({ onUnlock }: ComingSoonPageProps) {
  const clickCount = useRef(0)
  const [feedbackKey, setFeedbackKey] = useState(0)

  useEffect(() => {
    document.title = 'Site en préparation | Defibrillateur.TN'
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (robots) robots.content = 'noindex, nofollow'
  }, [])

  const unlock = () => {
    clickCount.current += 1
    setFeedbackKey(clickCount.current)
    if (clickCount.current === 5) onUnlock()
  }

  return (
    <main className="relative isolate grid min-h-[100dvh] overflow-hidden bg-navy-950 px-5 py-7 text-white sm:px-8 sm:py-9">
      <img
        src="/site-en-construction.png"
        alt=""
        aria-hidden="true"
        width={1664}
        height={936}
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(5_17_31_/_0.93),rgb(5_17_31_/_0.78)_46%,rgb(5_17_31_/_0.63))]"
      />

      <section className="mx-auto grid w-full max-w-6xl place-items-center">
        <div className="w-full max-w-xl text-center">
          <button
            key={feedbackKey}
            type="button"
            onClick={unlock}
            aria-label={site.name}
            className="rounded-md px-3 py-2 transition-[opacity,transform] duration-200 hover:opacity-80 active:scale-[0.98] focus-visible:outline-white"
          >
            <img
              src="/logo-defibrillateur-tn-blanc.svg"
              alt=""
              aria-hidden="true"
              width={206}
              height={44}
              className="h-9 w-auto sm:h-10"
            />
          </button>

          <h1 className="mt-10 text-[clamp(2.2rem,6vw,4.3rem)] leading-[1.04] font-bold tracking-[-0.055em] text-white">
            Site en préparation
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-white/80 sm:text-[17px]">
            Notre site sera bientôt disponible.
          </p>

          <a
            href={`mailto:${contact.email}`}
            className="mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-white/80 transition-colors hover:text-white"
          >
            <EnvelopeSimple size={17} weight="bold" aria-hidden="true" />
            {contact.email}
          </a>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl justify-center text-[11px] font-medium text-white/45">
        © {new Date().getFullYear()} {site.name}
        <span className="sr-only" aria-live="polite">
          {feedbackKey > 0 ? 'Accès en cours de vérification.' : ''}
        </span>
      </footer>
    </main>
  )
}
