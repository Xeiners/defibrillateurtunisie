import { useEffect, type RefObject } from 'react'
import { gsap } from './gsap'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type MarqueeOptions = {
  /** Vitesse de défilement, en pixels par seconde. */
  speed?: number
  /**
   * Sens dans lequel le contenu se déplace à l'écran.
   *
   * `left` est le réglage par défaut, celui du catalogue. `right` inverse
   * simplement la course, sans rien changer d'autre.
   */
  direction?: 'left' | 'right'
  /**
   * Nombre d'éléments sur la piste.
   *
   * Ce n'est pas une option de réglage : c'est la dépendance qui relance la
   * boucle quand le contenu arrive ou que le nombre de copies change. Sans
   * elle, l'effet mesurerait une piste encore vide et la boucle tournerait sur
   * une largeur nulle.
   */
  itemCount?: number
  /** Autorise le déplacement manuel de la piste au pointeur. */
  draggable?: boolean
}

/**
 * Défilement continu et sans couture.
 *
 * La piste contient un nombre PAIR de copies du contenu. Parcourir 50% de sa
 * largeur ramène donc la seconde moitié très précisément là où était la
 * première : la répétition est invisible, sans calcul de position par élément.
 * Condition : si les éléments sont séparés par un écart, la piste doit se
 * terminer par ce même écart, sinon la moitié tombe à un demi-écart près et la
 * boucle saute.
 *
 * Vers la droite, la course est inversée : la piste part de `-50%` et revient
 * à `0`. Ces deux positions montrent le même contenu, si bien que le retour au
 * départ à chaque tour ne se voit pas.
 *
 * Le survol et le focus ne coupent pas la boucle, ils amènent son `timeScale`
 * à zéro : la piste ralentit puis repart, au lieu de s'arrêter net sous le
 * curseur. Ces événements sont écoutés sur `hoverZone`, en pratique le cadre
 * qui contient la piste.
 */
export function useMarquee(
  hoverZone: RefObject<HTMLElement | null>,
  track: RefObject<HTMLElement | null>,
  { speed = 55, direction = 'left', itemCount = 0, draggable = false }: MarqueeOptions = {},
) {
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const zoneEl = hoverZone.current
    const trackEl = track.current
    if (!zoneEl || !trackEl || prefersReducedMotion) return
    if (itemCount === 0) return

    const durationFor = () => trackEl.scrollWidth / 2 / speed

    const cycle = { ease: 'none', repeat: -1, duration: durationFor() }
    const loop =
      direction === 'right'
        ? gsap.fromTo(trackEl, { xPercent: -50 }, { xPercent: 0, ...cycle })
        : gsap.to(trackEl, { xPercent: -50, ...cycle })

    const glideTo = (timeScale: number) =>
      gsap.to(loop, {
        timeScale,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: true,
      })

    const pause = () => glideTo(0)
    const resume = () => glideTo(1)

    let isDragging = false
    let dragStart: {
      x: number
      time: number
      pointerId: number
      lastX: number
      lastAt: number
      velocity: number
    } | null = null
    const onPointerDown = (event: PointerEvent) => {
      if (!draggable || event.button !== 0) return
      const now = performance.now()
      dragStart = {
        x: event.clientX,
        time: loop.totalTime(),
        pointerId: event.pointerId,
        lastX: event.clientX,
        lastAt: now,
        velocity: 0,
      }
      isDragging = true
      gsap.killTweensOf(loop)
      loop.pause()
      zoneEl.dataset.dragging = 'true'
      zoneEl.setPointerCapture(event.pointerId)
      if (event.pointerType === 'mouse') event.preventDefault()
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!dragStart || event.pointerId !== dragStart.pointerId) return
      const delta = event.clientX - dragStart.x
      const directionSign = direction === 'left' ? -1 : 1
      loop.totalTime(dragStart.time + (delta * directionSign) / speed)
      const now = performance.now()
      const elapsed = now - dragStart.lastAt
      if (elapsed > 0) dragStart.velocity = (event.clientX - dragStart.lastX) / elapsed
      dragStart.lastX = event.clientX
      dragStart.lastAt = now
    }
    const finishDrag = (event: PointerEvent) => {
      if (!dragStart || event.pointerId !== dragStart.pointerId) return
      const releaseVelocity = dragStart.velocity
      dragStart = null
      isDragging = false
      delete zoneEl.dataset.dragging
      if (zoneEl.hasPointerCapture(event.pointerId)) zoneEl.releasePointerCapture(event.pointerId)
      const momentum = 1 + Math.min(2, Math.abs(releaseVelocity) * 3)
      loop.timeScale(1).play()
      if (momentum > 1.05) {
        gsap.to(loop, {
          timeScale: momentum,
          duration: 0.14,
          ease: 'power2.out',
          overwrite: true,
          onComplete: () =>
            gsap.to(loop, {
              timeScale: 1,
              duration: 0.9,
              ease: 'power2.out',
              overwrite: true,
            }),
        })
      }
    }

    const onPointerEnter = () => {
      if (!isDragging) pause()
    }
    const onPointerLeave = () => {
      if (!isDragging) resume()
    }

    zoneEl.addEventListener('pointerenter', onPointerEnter)
    zoneEl.addEventListener('pointerleave', onPointerLeave)
    zoneEl.addEventListener('focusin', pause)
    zoneEl.addEventListener('focusout', resume)
    if (draggable) {
      zoneEl.addEventListener('pointerdown', onPointerDown)
      zoneEl.addEventListener('pointermove', onPointerMove)
      zoneEl.addEventListener('pointerup', finishDrag)
      zoneEl.addEventListener('pointercancel', finishDrag)
    }

    // La largeur des éléments change aux points de bascule : la vitesse doit
    // rester constante à l'écran, donc la durée se recalcule.
    const observer = new ResizeObserver(() => {
      loop.duration(durationFor())
    })
    observer.observe(trackEl)

    return () => {
      observer.disconnect()
      zoneEl.removeEventListener('pointerenter', onPointerEnter)
      zoneEl.removeEventListener('pointerleave', onPointerLeave)
      zoneEl.removeEventListener('focusin', pause)
      zoneEl.removeEventListener('focusout', resume)
      zoneEl.removeEventListener('pointerdown', onPointerDown)
      zoneEl.removeEventListener('pointermove', onPointerMove)
      zoneEl.removeEventListener('pointerup', finishDrag)
      zoneEl.removeEventListener('pointercancel', finishDrag)
      delete zoneEl.dataset.dragging
      loop.kill()
      gsap.set(trackEl, { clearProps: 'transform' })
    }
  }, [hoverZone, track, prefersReducedMotion, speed, direction, itemCount, draggable])
}
