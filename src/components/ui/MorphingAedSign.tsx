import { useEffect, useState, type CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { useLocale } from '@/i18n/LocaleProvider'

/**
 * Les trois panneaux « défibrillateur » que l'on pose chez le client :
 *   - `sticker`  l'autocollant, pictogramme et texte côte à côte ;
 *   - `panel`    le panneau d'entrée, en paysage, trilingue ;
 *   - `arrow`    le fléchage vertical « DAE », flèche vers le bas ;
 *   - `poster`   l'affiche en portrait : l'appareil, son cœur, et la victime
 *                allongée avec ses électrodes.
 */
export type AedSignShape = 'sticker' | 'panel' | 'arrow' | 'poster'

const SHAPES: readonly AedSignShape[] = ['sticker', 'panel', 'arrow', 'poster']

/** Temps passé sur chaque forme avant la suivante. */
const HOLD = 3200

/** Une boîte : position et taille en pixels, dans le panneau. */
type Box = { left: number; top: number; width: number; height: number }

/**
 * Géométrie de chaque forme. Tout est positionné en absolu, en pixels : c'est
 * ce qui permet à un même élément (le cœur, chaque lettre) de GLISSER d'une
 * forme à l'autre au lieu de disparaître et de réapparaître ailleurs.
 */
const LAYOUT: Record<
  AedSignShape,
  {
    size: { width: number; height: number }
    heart: Box
    /** Lettres D, A, E : centre de chacune, et taille de police. */
    letters: { x: number; y: number }[] | null
    letterSize: number
  }
> = {
  sticker: {
    size: { width: 236, height: 68 },
    heart: { left: 12, top: 12, width: 44, height: 44 },
    // Repliées derrière le cœur : elles en sortent à la transformation.
    letters: null,
    letterSize: 10,
  },
  panel: {
    size: { width: 220, height: 128 },
    heart: { left: 94, top: 34, width: 32, height: 32 },
    letters: [
      { x: 99, y: 84 },
      { x: 110, y: 84 },
      { x: 121, y: 84 },
    ],
    letterSize: 12,
  },
  arrow: {
    size: { width: 64, height: 180 },
    heart: { left: 12, top: 10, width: 40, height: 40 },
    letters: [
      { x: 32, y: 70 },
      { x: 32, y: 94 },
      { x: 32, y: 118 },
    ],
    letterSize: 19,
  },
  poster: {
    size: { width: 140, height: 200 },
    // Centré sur l'appareil blanc : le cœur occupe la gauche de sa boîte, la
    // droite étant réservée à la croix.
    heart: { left: 51, top: 34, width: 44, height: 44 },
    letters: null,
    letterSize: 10,
  },
}

/** Durée et courbe partagées : tout bouge ensemble, comme une seule pièce. */
const MORPH = 'all 750ms cubic-bezier(0.32, 0.72, 0, 1)'

const boxStyle = (box: Box): CSSProperties => ({ ...box, transition: MORPH })

/** Affiché seulement dans une forme : fondu, avec un léger décalage. */
const onlyIn = (isVisible: boolean, delay = 0): CSSProperties => ({
  opacity: isVisible ? 1 : 0,
  transition: `opacity ${isVisible ? 400 : 200}ms ease ${isVisible ? 250 + delay : 0}ms`,
})

/**
 * Panneau DAE qui passe d'une forme à l'autre : autocollant, panneau
 * trilingue, fléchage vertical, puis affiche en portrait. Le cadre change de taille, le cœur et
 * les lettres « D A E » se déplacent, les textes propres à chaque forme se
 * relaient en fondu.
 *
 * Redessiné plutôt que repris d'une image : les panneaux du commerce citent le
 * décret français n° 2007-705, sans valeur en Tunisie. Le pictogramme suit le
 * symbole international du DAE (cœur, éclair, croix).
 *
 * `isMorphing` à `false` fige l'autocollant : en mobile, la forme verticale
 * monterait sur le titre de la photo. Le relais s'arrête au survol, et un clic
 * passe à la forme suivante.
 */
export function MorphingAedSign({ isMorphing = true, className }: { isMorphing?: boolean; className?: string }) {
  const { locale } = useLocale()
  const [index, setIndex] = useState(0)
  const [isHeld, setIsHeld] = useState(false)

  const shape = isMorphing ? SHAPES[index] : 'sticker'
  const layout = LAYOUT[shape]

  useEffect(() => {
    if (!isMorphing || isHeld) return
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % SHAPES.length), HOLD)
    return () => window.clearTimeout(timer)
  }, [isMorphing, isHeld, index])

  const isEn = locale === 'en'

  return (
    <div
      role="img"
      aria-label={isEn ? 'Sign: this site is equipped with a defibrillator' : 'Panneau : ce site est équipé d’un défibrillateur'}
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onClick={isMorphing ? () => setIndex((current) => (current + 1) % SHAPES.length) : undefined}
      style={{ ...layout.size, transition: MORPH }}
      className={cn(
        'relative rounded-lg bg-white shadow-[0_12px_26px_-10px_rgb(7_18_36/0.45)]',
        isMorphing && 'cursor-pointer',
        className,
      )}
    >
      {/* Le fond vert, bordé de blanc comme les vrais panneaux. */}
      <div aria-hidden="true" className="absolute inset-1 overflow-hidden rounded-md bg-brand-600">
        {/* Autocollant : le filet blanc qui sépare pictogramme et texte. */}
        <span
          className="absolute top-0 bottom-0 left-[60px] w-1 bg-white"
          style={onlyIn(shape === 'sticker')}
        />
        <p
          className="absolute inset-y-0 right-2 left-[68px] flex items-center justify-center text-center text-[11.5px] leading-[1.15] font-extrabold text-white uppercase"
          style={onlyIn(shape === 'sticker')}
        >
          <span>
            {isEn ? 'This site has' : 'Ce site est équipé'}
            <br />
            {isEn ? 'a defibrillator' : 'd’un défibrillateur'}
          </span>
        </p>

        {/* Panneau : la langue du site en haut, l'arabe en bas, le
            pictogramme encadré au milieu. Le vrai panneau porte aussi
            l'anglais et des phrases plus longues ; à cette taille, elles
            déborderaient du cadre. `truncate` reste en garde-fou. */}
        <p
          className="absolute inset-x-2 top-2 text-center truncate text-[9px] leading-tight font-bold text-white"
          style={onlyIn(shape === 'panel')}
        >
          {isEn ? 'This site has a defibrillator' : 'Ce site est équipé d’un défibrillateur'}
        </p>
        <span
          className="absolute rounded-[3px] border-2 border-white"
          style={{
            left: 84,
            top: 26,
            width: 44,
            height: 66,
            opacity: shape === 'panel' ? 1 : 0,
            scale: shape === 'panel' ? '1' : '0.7',
            transition: `${MORPH}, opacity 300ms ease ${shape === 'panel' ? 300 : 0}ms`,
          }}
        />
        <span
          className="absolute h-0.5 bg-white"
          style={{ left: 84, top: 66, width: 44, ...onlyIn(shape === 'panel', 80) }}
        />
        <p
          dir="rtl"
          lang="ar"
          className="absolute inset-x-2 bottom-2 text-center truncate text-[9.5px] leading-tight font-semibold text-white"
          style={onlyIn(shape === 'panel', 120)}
        >
          هذا الموقع مجهز بمزيل الرجفان
        </p>

        {/* Fléchage : la flèche vers le bas, sous les lettres. */}
        <svg
          viewBox="0 0 40 40"
          className="absolute"
          style={{ left: 14, top: 132, width: 28, height: 28, ...onlyIn(shape === 'arrow', 120) }}
        >
          <path d="M20 38 4 22h10V2h12v20h10L20 38Z" fill="#fff" />
        </svg>

        {/* Affiche : l'appareil blanc (coins du haut coupés, poignée), le nom,
            puis la victime allongée, électrodes posées, l'appareil à côté.
            Taille fixe : elle ne s'étire pas pendant que le cadre grandit. */}
        <svg
          viewBox="0 0 132 192"
          className="absolute top-0 left-0"
          style={{ width: 132, height: 192, ...onlyIn(shape === 'poster') }}
        >
          <path
            d="M30 8H102L122 30V108Q122 112 118 112H14Q10 112 10 108V30Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="50" y="16" width="32" height="8" rx="4" className="fill-brand-600" />

          {/* La victime et l'appareil, décalqués sur l'affiche d'origine
              (1180 × 540) puis ramenés au bas de l'affiche. Une seule
              silhouette : tête, bras ouverts, jambes écartées. */}
          <g transform="translate(2 126) scale(0.108)">
            <path fill="#fff" d="M480 185C482 170 492 163 505 162L600 155C640 150 680 140 730 125C770 112 800 108 830 108C860 110 880 130 890 145L905 162C912 150 920 130 940 118C965 103 1010 100 1030 120C1045 135 1048 170 1035 190C1025 205 1012 210 1000 211C975 212 950 208 930 210C945 218 955 230 958 245C962 265 962 290 950 310C935 340 880 372 830 390C780 405 730 420 690 428C670 432 650 437 630 436C612 435 605 425 612 418C620 410 635 405 645 400C652 397 655 393 662 394C720 392 815 352 866 302C840 316 790 316 775 318C730 330 650 365 580 383C520 395 470 405 430 428C390 445 300 455 250 470C210 482 180 510 150 512C125 512 120 495 120 470C120 455 125 448 135 447C200 440 300 410 380 380C430 360 470 330 492 310C440 322 380 335 330 345C270 358 200 360 175 373C160 382 150 398 125 408C100 410 80 380 50 350C30 330 10 310 18 295C25 285 40 292 60 305C80 320 100 332 150 333C220 325 320 285 400 255C440 240 470 215 500 206C540 200 620 190 680 182C620 183 560 185 520 193C512 190 510 186 507 188C502 200 490 203 478 202C472 198 476 190 480 185Z" />
            {/* Électrodes, bordées de blanc, et leurs fils. */}
            <g className="fill-brand-800" stroke="#fff" strokeWidth="8">
              <rect x="773" y="130" width="82" height="58" rx="12" transform="rotate(-15 814 159)" />
              <rect x="773" y="271" width="64" height="44" rx="8" transform="rotate(-10 805 293)" />
            </g>
            <g fill="none" className="stroke-brand-800" strokeWidth="5" strokeLinecap="round">
              <path d="M617 250C690 232 760 215 865 192" />
              <path d="M645 177C700 168 740 158 780 148" />
              <path d="M780 182C765 205 772 225 810 230 860 238 920 260 950 295" />
              <path d="M750 160C758 195 770 225 800 272" />
              <path d="M795 275C810 255 860 245 905 268 925 280 935 290 940 300" />
              <path d="M885 205C900 222 915 238 925 250" />
            </g>

            {/* L'appareil posé à côté de la tête. */}
            <path d="M1022 268H1128L1150 296V428Q1150 435 1143 435H1002Q995 435 995 428V296Z" fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
            <rect x="1045" y="288" width="56" height="11" rx="5.5" className="fill-brand-600" />
            <g transform="translate(1019 309) scale(1.86)">
              <path
                d="M28 60C10 47 3 37 3 26c0-8 6-14 13.5-14 5 0 9 2.6 11.5 7 2.5-4.4 6.5-7 11.5-7C47 12 53 18 53 26c0 11-7 21-25 34Z"
                className="fill-brand-600"
              />
              <path d="M5 34H17L20 29 24 39 28 20 32 46 36 31 39 34H51" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
            </g>
          </g>
        </svg>
        <p
          className="absolute inset-x-3 text-center leading-none font-extrabold text-brand-600"
          style={{ top: 75, fontSize: 11.5, ...onlyIn(shape === 'poster', 80) }}
        >
          {isEn ? 'Defibrillator' : 'Défibrillateur'}
        </p>
        <p
          className="absolute inset-x-3 text-center leading-none font-bold text-brand-600"
          style={{ top: 91, fontSize: 9, ...onlyIn(shape === 'poster', 120) }}
        >
          {isEn ? 'Heart restarter' : 'Relance le cœur'}
        </p>
      </div>

      {/* Le cœur, présent dans toutes les formes : il se déplace. Il est placé
          dans le panneau entier, et non dans le fond vert inset de 4 px. Sur
          l'affiche, posé sur le blanc, il passe au vert et l'éclair laisse
          place au tracé de l'électrocardiogramme. */}
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="absolute"
        style={boxStyle(layout.heart)}
      >
        <path
          d="M28 60C10 47 3 37 3 26c0-8 6-14 13.5-14 5 0 9 2.6 11.5 7 2.5-4.4 6.5-7 11.5-7C47 12 53 18 53 26c0 11-7 21-25 34Z"
          className={shape === 'poster' ? 'fill-brand-600' : 'fill-white'}
          style={{ transition: 'fill 400ms ease' }}
        />
        <path d="M32 19 20 38h8l-4 15 13-21h-8l3-13Z" className="fill-brand-600" style={onlyIn(shape !== 'poster')} />
        <path
          d="M5 34H17L20 29 24 39 28 20 32 46 36 31 39 34H51"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={onlyIn(shape === 'poster')}
        />
        <path d="M53 0h5v7h6v5h-6v7h-5v-7h-6V7h6Z" fill="#fff" style={onlyIn(shape !== 'poster')} />
      </svg>

      {/* Les lettres D, A, E : en ligne dans le panneau, en colonne sur le
          fléchage, repliées sous le cœur sur l'autocollant et l'affiche. */}
      {['D', 'A', 'E'].map((letter, i) => {
        const point = layout.letters?.[i] ?? {
          x: layout.heart.left + layout.heart.width / 2,
          y: layout.heart.top + layout.heart.height / 2,
        }
        return (
          <span
            key={letter}
            aria-hidden="true"
            className="absolute -translate-x-1/2 -translate-y-1/2 leading-none font-extrabold text-white"
            style={{
              left: point.x,
              top: point.y,
              fontSize: layout.letterSize,
              opacity: layout.letters ? 1 : 0,
              transition: `${MORPH}, opacity 300ms ease ${layout.letters ? 150 + i * 60 : 0}ms`,
            }}
          >
            {letter}
          </span>
        )
      })}
    </div>
  )
}
