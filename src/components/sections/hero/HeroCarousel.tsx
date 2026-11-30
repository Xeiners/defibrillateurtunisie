import { useEffect, useRef, useState } from 'react'
import { Heartbeat } from '@phosphor-icons/react'
import { CabinetModel } from '@/components/ui/CabinetModel'
import { MorphingAedSign } from '@/components/ui/MorphingAedSign'
import { usePrefersReducedMotion } from '@/animations/usePrefersReducedMotion'
import { heroSlides } from '@/data/landing'
import { cn } from '@/lib/cn'
import { useLocale } from '@/i18n/LocaleProvider'

/** Temps d'affichage d'une photo. */
const SLIDE_DURATION = 5500

/** Le point `lg` de Tailwind. */
const WIDE_QUERY = '(min-width: 64rem)'

/**
 * Fondu vers le blanc de la page : par le haut en mobile, où la photo passe
 * sous le texte, par la gauche en grand écran, où elle est à côté.
 */
const FADE_CLASS =
  '[mask-image:linear-gradient(to_bottom,transparent,black_22%)] lg:[mask-image:linear-gradient(to_right,transparent_0,rgb(0_0_0/0.6)_8%,black_20%)]'

/**
 * Le grand visuel du hero : les photos défilent en fondu, plein cadre, sur
 * toute la moitié droite. Le cadre touche la barre de navigation et la section
 * suivante, déborde jusqu'au bord droit de la fenêtre, et se fond dans le blanc
 * de la page côté texte au lieu de s'arrêter sur un bord net.
 *
 * Défilement automatique, suspendu au survol ; la flèche passe à la suivante
 * et relance le décompte. Sous « mouvement réduit », les photos changent sans
 * zoom.
 *
 * Le panneau « Ce site est équipé d'un défibrillateur » reste posé au premier
 * plan, dans la zone de fondu, et passe par les trois panneaux que l'on pose
 * chez le client (voir `MorphingAedSign`).
 */
export function HeroCarousel() {
  const { locale, t } = useLocale()
  const prefersReducedMotion = usePrefersReducedMotion()
  const [slideState, setSlideState] = useState({
    active: 0,
    previous: null as number | null,
    direction: 1 as 1 | -1,
  })
  const [isPaused, setIsPaused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState(0)
  const remainingRef = useRef(SLIDE_DURATION)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const suppressClickUntilRef = useRef(0)

  const { active, previous, direction } = slideState
  const total = heroSlides.length
  const advanceBy = (step: number) =>
    setSlideState((current) => ({
      active: (current.active + step + total) % total,
      previous: current.active,
      direction: step > 0 ? 1 : -1,
    }))

  useEffect(() => {
    remainingRef.current = SLIDE_DURATION
    setProgress(0)
  }, [active])

  // La barre suit le temps restant et conserve sa progression au survol.
  useEffect(() => {
    if (isPaused) return
    const duration = remainingRef.current
    const startedAt = performance.now()
    const timer = window.setTimeout(() => {
      setSlideState((current) => ({
        active: (current.active + 1) % total,
        previous: current.active,
        direction: 1,
      }))
    }, duration)
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setProgress(Math.min(1, (SLIDE_DURATION - duration + elapsed) / SLIDE_DURATION))
    }, 50)

    return () => {
      window.clearTimeout(timer)
      window.clearInterval(interval)
      const elapsed = performance.now() - startedAt
      remainingRef.current = Math.max(0, duration - elapsed)
      setProgress(1 - remainingRef.current / SLIDE_DURATION)
    }
  }, [isPaused, active, total])

  // Le panneau ne change de forme qu'en grand écran : plus bas, le titre de la
  // photo est au-dessus de lui, et la forme verticale monterait dessus.
  const [isWide, setIsWide] = useState(() => window.matchMedia(WIDE_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY)
    const onChange = () => setIsWide(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return (
    <div
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onPointerDown={(event) => {
        if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return
        if (event.pointerType === 'mouse') event.preventDefault()
        dragStartRef.current = { x: event.clientX, y: event.clientY }
        setIsDragging(true)
      }}
      onPointerUp={(event) => {
        const start = dragStartRef.current
        dragStartRef.current = null
        setIsDragging(false)
        if (!start) return
        const deltaX = event.clientX - start.x
        const deltaY = event.clientY - start.y
        if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return
        event.preventDefault()
        suppressClickUntilRef.current = Date.now() + 500
        remainingRef.current = SLIDE_DURATION
        setProgress(0)
        advanceBy(deltaX < 0 ? 1 : -1)
      }}
      onPointerCancel={() => {
        dragStartRef.current = null
        setIsDragging(false)
      }}
      onClickCapture={(event) => {
        if (Date.now() > suppressClickUntilRef.current) return
        event.preventDefault()
        event.stopPropagation()
        suppressClickUntilRef.current = 0
      }}
      className={cn(
        'relative -mx-4 h-[420px] touch-pan-y select-none sm:-mx-6 sm:h-[500px] md:h-[540px] lg:mx-0 lg:h-full lg:min-h-[580px]',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
    >
      <div
        role="region"
        aria-roledescription={locale === 'en' ? 'carousel' : 'carrousel'}
        aria-label={locale === 'en' ? 'Our installations' : 'Nos installations'}
        className={cn('absolute inset-0 overflow-hidden', FADE_CLASS)}
      >
        {heroSlides.map((slide, index) => {
          const isActive = index === active
          return (
            <figure
              key={slide.id}
              aria-hidden={!isActive}
              style={{
                transform: isActive
                  ? 'translateX(0)'
                  : index === previous
                    ? `translateX(${direction === 1 ? '-100%' : '100%'})`
                    : `translateX(${direction === 1 ? '100%' : '-100%'})`,
              }}
              className={cn(
                'absolute inset-0 m-0',
                !prefersReducedMotion && (isActive || index === previous) && 'transition-transform duration-700 ease-smooth',
              )}
            >
              <img
                src={slide.src}
                alt={t(slide.alt)}
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
                style={{ objectPosition: slide.fit === 'contain' ? '50% 50%' : slide.focus }}
                className={cn(
                  'size-full',
                  slide.fit === 'contain'
                    ? 'bg-white object-contain lg:pl-16'
                    : 'object-cover',
                )}
              />
            </figure>
          )
        })}

      </div>

      {/* Toute la photo est un lien vers la partie du site qui en parle. Le
          titre est dans le lien : c'est lui qui le nomme. Seul le lien de la
          photo active est atteignable. */}
      {heroSlides.map((slide, index) => {
        const isActive = index === active
        return (
          <a
            key={slide.id}
            href={slide.link.href}
            inert={!isActive}
            className={cn(
              'group absolute inset-0 transition-opacity duration-700 ease-smooth focus-visible:outline-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
              isActive ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <span className="absolute inset-x-4 bottom-28 pr-14 sm:inset-x-6 sm:bottom-40 sm:max-w-md sm:pr-0 lg:inset-x-8 lg:bottom-10 lg:max-w-none lg:text-right">
              <span className="inline-flex max-w-full items-center gap-2 rounded-lg border-[3px] border-white bg-[#07994f] px-2.5 py-2 text-left text-white shadow-[0_8px_22px_-10px_rgb(7_18_36/0.5)] sm:gap-3 sm:px-3 sm:py-2.5">
                <span className="grid size-10 shrink-0 place-items-center border-r-2 border-white/90 pr-2 sm:size-12 sm:pr-2.5">
                  <Heartbeat size={27} weight="fill" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] leading-tight font-extrabold uppercase tracking-wide sm:text-[18px]">
                    {t(slide.title)}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug font-semibold sm:text-[13px] lg:whitespace-nowrap">
                    {t(slide.caption)}
                  </span>
                </span>
              </span>
            </span>
          </a>
        )
      })}

      <div
        role="group"
        aria-label={locale === 'en' ? 'Choose a slide' : 'Choisir une diapositive'}
        style={{ transform: 'none', rotate: '0deg' }}
        className="absolute inset-x-0 bottom-0 z-20 flex flex-row items-center justify-center gap-1"
      >
        {heroSlides.map((slide, index) => {
          const isActive = index === active
          return (
            <button
              key={slide.id}
              type="button"
              aria-label={locale === 'en' ? `Show slide ${index + 1}: ${t(slide.title)}` : `Afficher la diapositive ${index + 1} : ${t(slide.title)}`}
              aria-pressed={isActive}
              style={{ transform: 'none', rotate: '0deg' }}
              onClick={() => {
                if (isActive) return
                setSlideState((current) => ({
                  active: index,
                  previous: current.active,
                  direction: index > current.active ? 1 : -1,
                }))
              }}
              className="group flex h-4 w-10 shrink-0 items-center sm:w-14 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy-950"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-px w-full transition-colors duration-200 sm:h-0.5',
                  'bg-navy-950/30 group-hover:bg-navy-950/60',
                )}
              >
                <span
                  className="block h-full bg-navy-950 transition-[width] duration-75"
                  style={{ width: isActive ? `${progress * 100}%` : '0%' }}
                />
              </span>
            </button>
          )
        })}
      </div>

      {/* Le panneau DAE, toujours au premier plan : un autocollant posé sur la
          photo, pas un élément de celle-ci. En mobile, en haut à droite, dans
          le fondu du haut, loin du titre et du bouton du bas. En grand écran,
          il passe en haut à gauche, dans le blanc du fondu : il grandit alors
          vers le bas en changeant de forme, loin du titre. */}
      <div
        data-anim="pop"
        className="sticker-slap absolute top-1 right-2 z-10 origin-top-right scale-[0.7] sm:top-3 sm:right-4 sm:scale-[0.85] lg:top-10 lg:right-auto lg:-left-32 lg:origin-top-left"
      >
        <MorphingAedSign isMorphing={isWide} />
      </div>

      {/* L'armoire en 3D, la même que dans la section des packs, posée en bas
          à gauche dans le blanc du fondu. Grand écran seulement : plus bas,
          le titre de la photo et le panneau occupent déjà ce coin. Au-dessus
          du lien de la photo, sinon on ne pourrait pas la faire tourner. */}
      {/* Le cadre du modèle est plus large que l'armoire : décalé vers la
          gauche pour que l'armoire tombe à l'aplomb du panneau DAE. */}
      <div className="absolute -bottom-2 -left-53 z-10 hidden w-64 lg:block xl:-left-50 xl:w-72">
        <CabinetModel className="h-60 xl:h-64" />
      </div>
    </div>
  )
}
