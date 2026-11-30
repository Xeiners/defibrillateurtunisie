import { useRef } from 'react'
import { useMarquee } from '@/animations/useMarquee'
import { useMarqueeCopies } from '@/animations/useMarqueeCopies'
import { usePrefersReducedMotion } from '@/animations/usePrefersReducedMotion'
import { brands } from '@/data/brands'
import { cn } from '@/lib/cn'
import { useLocale } from '@/i18n/LocaleProvider'

const EDGE_FADE =
  'linear-gradient(to right, transparent 0, black 10%, black 90%, transparent 100%)'

/**
 * « Ils nous font confiance » : un titre centré entre deux filets, puis les
 * logos CLIENTS sur un seul bandeau qui défile sur toute la largeur.
 *
 * Cases de largeur fixe, sans écart : la boucle de `useMarquee` reste exacte
 * quelle que soit la proportion des logos. Sous « mouvement réduit », les
 * logos se rangent sur des lignes centrées.
 */
export function BrandsBand() {
  const { locale } = useLocale()
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  const copies = useMarqueeCopies(viewportRef, {
    itemCount: brands.length,
    gap: 0,
    itemSelector: '[data-brand-cell]',
  })

  useMarquee(viewportRef, trackRef, {
    direction: 'left',
    speed: 26,
    itemCount: brands.length * copies,
    draggable: true,
  })

  return (
    <section aria-labelledby="confiance-titre" className="bg-white pt-6 pb-2 sm:pt-8 overflow-x-clip">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 sm:px-6">
        <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-transparent to-navy-200" />
        <h2
          id="confiance-titre"
          data-anim="pop"
          className="text-center text-[15px] font-semibold text-navy-700 sm:text-[16px]"
        >
          {locale === 'en' ? <>Trusted by leading <span className="text-urgent-600">organisations</span></> : <>Ils nous font <span className="text-urgent-600">confiance</span></>}
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-linear-to-l from-transparent to-navy-200" />
      </div>

      <div
        ref={viewportRef}
        className={cn(
          'mt-3 py-2 touch-pan-y select-none sm:mt-4',
          !prefersReducedMotion && 'overflow-hidden cursor-grab data-[dragging=true]:cursor-grabbing',
        )}
        style={
          prefersReducedMotion
            ? undefined
            : { maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }
        }
      >
        <ul
          ref={trackRef}
          aria-labelledby="confiance-titre"
          className={cn(
            'flex list-none',
            prefersReducedMotion ? 'flex-wrap justify-center px-4' : 'w-max',
          )}
        >
          {Array.from({ length: copies }, (_, copy) =>
            brands.map((brand) => (
              <li
                key={`${copy}-${brand.id}`}
                data-brand-cell
                inert={copy > 0}
                className="grid h-20 w-36 shrink-0 place-items-center px-4 sm:w-44"
              >
                {/* Les fichiers sont détourés de leurs marges : chaque logo
                    remplit donc la case, quelle que soit sa proportion. */}
                <img
                  src={brand.logo}
                  alt={brand.name}
                  draggable={false}
                  decoding="async"
                  className="max-h-14 w-auto max-w-full object-contain transition-transform duration-300 hover:scale-105"
                />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  )
}
