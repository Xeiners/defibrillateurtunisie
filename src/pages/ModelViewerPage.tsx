import { useEffect, useState } from 'react'
import { ArrowLeft, Cube, MagnifyingGlassPlus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { CabinetModel } from '@/components/ui/CabinetModel'
import { Logo } from '@/components/ui/Logo'
import { actions, site, type CabinetModelVariant } from '@/data/site'
import { useLocale } from '@/i18n/LocaleProvider'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/router/route-context'

/**
 * Vue plein écran dédiée à l'inspection 3D de l'armoire murale DAE.
 * Ouverte dans un nouvel onglet depuis le menu contextuel (clic droit) du modèle 3D.
 */
export function ModelViewerPage() {
  const { locale, t } = useLocale()
  const [modelVariant, setModelVariant] = useState<CabinetModelVariant>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('modele')
      if (param === 'sans-housse' || param === 'bare') return 'bare'
    }
    return 'bag'
  })

  useEffect(() => {
    const previousTitle = document.title
    document.title =
      locale === 'en'
        ? `3D Wall Cabinet — ${site.name}`
        : `Armoire murale DAE en 3D — ${site.name}`
    return () => {
      document.title = previousTitle
    }
  }, [locale])

  const handleVariantChange = (next: CabinetModelVariant) => {
    setModelVariant(next)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (next === 'bare') {
        url.searchParams.set('modele', 'sans-housse')
      } else {
        url.searchParams.delete('modele')
      }
      window.history.replaceState({}, '', url.toString())
    }
  }

  return (
    <div className="on-dark relative flex h-dvh w-full flex-col overflow-hidden bg-navy-950 text-white">
      {/* Halo lumineux d'arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-136 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/18 blur-3xl"
      />

      {/* Barre supérieure */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-navy-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-4">
          <Logo tone="dark" />
          <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 md:block" />
          <p className="hidden items-center gap-2 text-[13px] font-semibold text-navy-200 md:inline-flex">
            <Cube size={16} weight="duotone" className="text-brand-400" aria-hidden="true" />
            {locale === 'en' ? 'Interactive 3D Wall Cabinet' : 'Armoire murale DAE — Vue 3D interactive'}
          </p>
        </div>

        {/* Sélecteur de version (Avec housse / Sans housse) */}
        <div
          role="group"
          aria-label={locale === 'en' ? 'Defibrillator version' : 'Version du défibrillateur'}
          className="inline-flex items-center rounded-lg border border-white/15 bg-navy-900/90 p-1"
        >
          <button
            type="button"
            onClick={() => handleVariantChange('bag')}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors',
              modelVariant === 'bag'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-navy-200 hover:text-white',
            )}
          >
            {locale === 'en' ? 'With carry bag' : 'Avec housse'}
          </button>
          <button
            type="button"
            onClick={() => handleVariantChange('bare')}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors',
              modelVariant === 'bare'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-navy-200 hover:text-white',
            )}
          >
            {locale === 'en' ? 'Without bag' : 'Sans housse'}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={ROUTES.home}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/12"
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            {locale === 'en' ? 'Back to site' : 'Retour au site'}
          </a>
          <Button href={actions.quote.href} size="md" className="hidden sm:inline-flex">
            {t(actions.quote.label)}
          </Button>
        </div>
      </header>

      {/* Scène 3D plein écran */}
      <div className="relative z-0 flex flex-1 items-center justify-center">
        <CabinetModel
          variant="fullscreen"
          modelVariant={modelVariant}
          onModelVariantChange={handleVariantChange}
          className="h-full w-full"
        />
      </div>

      {/* Bandeau d'aide au bas de l'écran */}
      <footer className="pointer-events-none relative z-10 flex justify-center px-4 pb-5">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 rounded-full border border-white/15 bg-navy-900/85 px-4 py-2 text-[12px] font-medium text-navy-200 shadow-lg backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <Cube size={15} weight="bold" className="text-brand-400" aria-hidden="true" />
            {locale === 'en' ? 'Left click + drag: rotate 360°' : 'Clic gauche + glisser : pivoter à 360°'}
          </span>
          <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 sm:block" />
          <span className="inline-flex items-center gap-1.5">
            <MagnifyingGlassPlus size={15} weight="bold" className="text-brand-400" aria-hidden="true" />
            {locale === 'en' ? 'Scroll wheel / pinch: zoom in & out' : 'Molette / pincement : zoomer en détail'}
          </span>
        </div>
      </footer>
    </div>
  )
}
