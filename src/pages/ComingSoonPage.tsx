import { useEffect, useRef, useState } from 'react'
import { CheckCircle, EnvelopeSimple, Heartbeat, Wrench } from '@phosphor-icons/react'
import { contact, site } from '@/data/site'

type ComingSoonPageProps = {
  onUnlock: () => void
}

/**
 * Écran de prépublication. Le mot-symbole est le seul accès volontaire au site
 * en cours de préparation : cinq clics durant la visite ouvrent l'application.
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
    <main className="relative isolate grid min-h-[100dvh] overflow-hidden bg-navy-950 px-5 py-6 text-white sm:px-8 sm:py-8">
      <div aria-hidden="true" className="construction-grid absolute inset-0 -z-10 opacity-45" />
      <div aria-hidden="true" className="construction-glow absolute -top-48 left-1/2 -z-10 size-125 -translate-x-1/2 rounded-full" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <p className="text-[11px] font-bold tracking-[0.16em] text-white/55 uppercase sm:text-xs">
          {site.baseline}
        </p>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-brand-200 sm:text-xs">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-400 shadow-[0_0_0_5px_rgb(44_196_125/0.12)]" />
          Mise en préparation
        </span>
      </header>

      <section className="mx-auto grid w-full max-w-6xl place-items-center py-10 sm:py-14">
        <div className="w-full max-w-2xl text-center">
          <div className="relative mx-auto mb-8 grid aspect-square w-[min(54vw,15rem)] place-items-center sm:mb-10">
            <span aria-hidden="true" className="construction-orbit absolute inset-0 rounded-full border border-white/12" />
            <span aria-hidden="true" className="construction-orbit-delay absolute inset-[12%] rounded-full border border-brand-400/30" />

            <svg viewBox="0 0 240 240" aria-hidden="true" className="absolute inset-0 size-full">
              <path d="M20 140h45l16-38 28 77 22-49h89" fill="none" className="construction-pulse" />
              <path d="M22 140h196" fill="none" className="stroke-white/15" strokeWidth="2" />
            </svg>

            <span className="grid size-[42%] place-items-center rounded-2xl border border-white/15 bg-white/[0.06] shadow-[0_18px_45px_-18px_rgb(0_0_0/0.6)] backdrop-blur-sm">
              <Heartbeat size={42} weight="fill" className="text-brand-400 sm:size-13" aria-hidden="true" />
            </span>
          </div>

          <button
            key={feedbackKey}
            type="button"
            onClick={unlock}
            aria-label={site.name}
            className="animate-rise rounded-md px-3 py-2 transition-[opacity,transform] duration-200 hover:opacity-80 active:scale-[0.98] focus-visible:outline-white"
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

          <p className="text-[12px] font-bold tracking-[0.16em] text-brand-300 uppercase">
            Prochainement
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,7vw,4.7rem)] leading-[1.02] font-bold tracking-[-0.055em] text-white">
            Nous préparons votre accès.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-navy-200 sm:text-[17px]">
            Defibrillateur.TN finalise son espace de location, d’installation et de maintenance de défibrillateurs partout en Tunisie.
          </p>

          <div className="mx-auto mt-8 grid max-w-lg gap-3 text-left sm:grid-cols-2">
            <p className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4 text-[13px] leading-snug text-navy-100">
              <Wrench size={19} weight="bold" className="mt-0.5 shrink-0 text-brand-300" aria-hidden="true" />
              Les derniers réglages sont en cours.
            </p>
            <p className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4 text-[13px] leading-snug text-navy-100">
              <CheckCircle size={19} weight="fill" className="mt-0.5 shrink-0 text-brand-300" aria-hidden="true" />
              Un service prêt à protéger vos équipes.
            </p>
          </div>

          <a
            href={`mailto:${contact.email}`}
            className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-white/75 transition-colors hover:text-brand-300"
          >
            <EnvelopeSimple size={17} weight="bold" aria-hidden="true" />
            {contact.email}
          </a>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl justify-center text-[11px] font-medium text-white/35">
        © {new Date().getFullYear()} {site.name}
        <span className="sr-only" aria-live="polite">{feedbackKey > 0 ? 'Accès en cours de vérification.' : ''}</span>
      </footer>
    </main>
  )
}
