import { useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { ArrowSquareOut, Check, Cube } from '@phosphor-icons/react'
import { usePrefersReducedMotion } from '@/animations/usePrefersReducedMotion'
import { cabinetModel, type CabinetModelVariant } from '@/data/site'
import { cn } from '@/lib/cn'
import { useLocale } from '@/i18n/LocaleProvider'
import { ROUTES } from '@/router/route-context'

type CabinetModelProps = {
  className?: string
  /** `fullscreen` active le zoom et l'inspection plein écran sur `/modele-3d`. */
  variant?: 'inline' | 'fullscreen'
  /** Variante du défibrillateur à l'intérieur de l'armoire (`bag` avec housse noire, `bare` sans housse). */
  modelVariant?: CabinetModelVariant
  onModelVariantChange?: (next: CabinetModelVariant) => void
}

type MenuPosition = {
  x: number
  y: number
}

const MODEL_VARIANT_EVENT = 'cabinet-model-variant-change'
let sharedModelVariant: CabinetModelVariant = 'bag'

/**
 * L'armoire murale en 3D.
 *
 * `@google/model-viewer` pèse plusieurs centaines de kilo-octets : il est
 * importé après le premier rendu pour ne pas retarder la page. La boîte garde
 * sa hauteur pendant le chargement, rien ne bouge à l'apparition.
 *
 * `auto-rotate` est un attribut de présence : un `auto-rotate="false"` serait
 * lu comme vrai, d'où l'objet vide sous « mouvement réduit ».
 *
 * `touch-action="pan-y"` laisse la page défiler au doigt sur le modèle.
 */
export function CabinetModel({
  className,
  variant = 'inline',
  modelVariant: controlledVariant,
  onModelVariantChange,
}: CabinetModelProps) {
  const { locale, t } = useLocale()
  const prefersReducedMotion = usePrefersReducedMotion()
  const [isViewerReady, setIsViewerReady] = useState(false)
  const [internalVariant, setInternalVariant] = useState<CabinetModelVariant>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('modele')
      if (param === 'sans-housse' || param === 'bare') return 'bare'
    }
    return sharedModelVariant
  })
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null)

  const isFullscreen = variant === 'fullscreen'
  const activeModelVariant = controlledVariant ?? internalVariant

  const selectModelVariant = (next: CabinetModelVariant) => {
    sharedModelVariant = next
    setInternalVariant(next)
    onModelVariantChange?.(next)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<CabinetModelVariant>(MODEL_VARIANT_EVENT, { detail: next }))
    }
  }

  useEffect(() => {
    if (controlledVariant !== undefined) return
    const onVariantSync = (event: Event) => {
      const custom = event as CustomEvent<CabinetModelVariant>
      if (custom.detail === 'bag' || custom.detail === 'bare') {
        setInternalVariant(custom.detail)
      }
    }
    window.addEventListener(MODEL_VARIANT_EVENT, onVariantSync)
    return () => window.removeEventListener(MODEL_VARIANT_EVENT, onVariantSync)
  }, [controlledVariant])

  useEffect(() => {
    let isCurrent = true

    import('@google/model-viewer')
      .then(({ ModelViewerElement }) => {
        // Par défaut, model-viewer baisse la résolution jusqu'à 50 % quand la
        // page est chargée, et l'armoire, toujours en rotation, ne repasse
        // jamais en pleine résolution : l'étiquette devient floue. Le modèle
        // est petit, le rendu à 100 % ne coûte presque rien.
        ModelViewerElement.minimumRenderScale = 1
        if (isCurrent) setIsViewerReady(true)
      })
      .catch(() => {
        // La boîte reste vide si le module ne se charge pas.
      })

    return () => {
      isCurrent = false
    }
  }, [])

  // Fermeture du menu contextuel au clic extérieur, défilement ou touche Échap
  useEffect(() => {
    if (!menuPos) return

    const close = () => setMenuPos(null)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('click', close)
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuPos])

  const handleContextMenu = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const menuWidth = 290
    const menuHeight = isFullscreen ? 110 : 156
    const x = Math.max(12, Math.min(event.clientX, window.innerWidth - menuWidth - 12))
    const y = Math.max(12, Math.min(event.clientY, window.innerHeight - menuHeight - 12))

    setMenuPos({ x, y })
  }

  const motionProps = prefersReducedMotion
    ? {}
    : {
        'auto-rotate': true,
        'auto-rotate-delay': 800,
        'rotation-per-second': isFullscreen ? '14deg' : '22deg',
      }

  const viewerProps = isFullscreen
    ? {
        'camera-orbit': '20deg 78deg 88%',
        'min-camera-orbit': 'auto auto 45%',
        'max-camera-orbit': 'auto auto 160%',
        'field-of-view': '28deg',
        loading: 'eager' as const,
      }
    : {
        'camera-orbit': '25deg 78deg 105%',
        'disable-pan': true,
        'disable-zoom': true,
        'touch-action': 'pan-y',
        loading: 'lazy' as const,
      }

  const modelSrc = activeModelVariant === 'bare' ? cabinetModel.bareSrc : cabinetModel.src
  const fullscreenHref =
    activeModelVariant === 'bare' ? `${ROUTES.model}?modele=sans-housse` : ROUTES.model

  return (
    <div
      onContextMenu={handleContextMenu}
      className={cn('relative w-full', className)}
    >
      {isViewerReady && (
        <model-viewer
          src={modelSrc}
          alt={t(cabinetModel.alt)}
          environment-image="neutral"
          exposure="1.1"
          shadow-intensity="1"
          shadow-softness="0.9"
          camera-controls
          {...viewerProps}
          {...motionProps}
          interaction-prompt="none"
          className="size-full [--poster-color:transparent] [--progress-bar-color:transparent]"
        />
      )}

      {menuPos &&
        createPortal(
          <div
            role="menu"
            style={{ top: menuPos.y, left: menuPos.x }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-9999 min-w-68 overflow-hidden rounded-lg border border-navy-200/80 bg-white p-1.5 text-navy-900 shadow-[0_12px_32px_-8px_rgb(7_18_36/0.28)]"
          >
            <div className="px-2.5 py-1 text-[11px] font-bold tracking-wider text-navy-400 uppercase">
              {locale === 'en' ? 'Defibrillator model' : 'Modèle de défibrillateur'}
            </div>

            <button
              type="button"
              role="menuitemradio"
              aria-checked={activeModelVariant === 'bag'}
              onClick={() => {
                selectModelVariant('bag')
                setMenuPos(null)
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] font-semibold transition-colors',
                activeModelVariant === 'bag'
                  ? 'bg-urgent-50 text-urgent-700'
                  : 'text-navy-800 hover:bg-navy-50',
              )}
            >
              <Check
                size={15}
                weight="bold"
                className={cn('shrink-0', activeModelVariant === 'bag' ? 'text-urgent-600' : 'opacity-0')}
                aria-hidden="true"
              />
              <span className="flex-1">
                {locale === 'en' ? 'ZOLL AED Plus — With carry bag' : 'ZOLL AED Plus — Avec housse'}
              </span>
            </button>

            <button
              type="button"
              role="menuitemradio"
              aria-checked={activeModelVariant === 'bare'}
              onClick={() => {
                selectModelVariant('bare')
                setMenuPos(null)
              }}
              className={cn(
                'mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] font-semibold transition-colors',
                activeModelVariant === 'bare'
                  ? 'bg-urgent-50 text-urgent-700'
                  : 'text-navy-800 hover:bg-navy-50',
              )}
            >
              <Check
                size={15}
                weight="bold"
                className={cn('shrink-0', activeModelVariant === 'bare' ? 'text-urgent-600' : 'opacity-0')}
                aria-hidden="true"
              />
              <span className="flex-1">
                {locale === 'en' ? 'ZOLL AED Plus — Without bag' : 'ZOLL AED Plus — Sans housse'}
              </span>
            </button>

            {!isFullscreen && (
              <>
                <div className="my-1 h-px bg-navy-100" />
                <a
                  role="menuitem"
                  href={fullscreenHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() => setMenuPos(null)}
                  className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-semibold text-navy-900 transition-colors hover:bg-urgent-50 hover:text-urgent-700"
                >
                  <Cube size={17} weight="duotone" className="shrink-0 text-urgent-600" aria-hidden="true" />
                  <span className="flex-1">
                    {locale === 'en' ? 'Open 3D model in new tab' : 'Ouvrir le modèle 3D en grand'}
                  </span>
                  <ArrowSquareOut size={15} weight="bold" className="shrink-0 text-navy-400" aria-hidden="true" />
                </a>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
