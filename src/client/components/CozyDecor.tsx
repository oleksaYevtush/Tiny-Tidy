import { useState } from 'react';

type DecorProps = {
  readonly className?: string;
};

type SpriteImgProps = DecorProps & {
  readonly src: string;
  readonly alt?: string;
};

const PixelPropImg = ({ src, alt = '', className = '' }: SpriteImgProps) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`pixel-crisp select-none pointer-events-none object-contain ${className}`}
    />
  );
};

/* --- Generated 16-bit Pixel Art Props (sliced cleanly from generated sheets) --- */

export const SleepingOrangeCatImg = ({ className = 'w-16 h-9' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_orange_sleep.png" className={className} />
);

export const SleepingOrangeFlatCatImg = ({
  className = 'w-20 h-7',
}: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_orange_flat.png" className={className} />
);

export const SleepingGreyCatImg = ({ className = 'w-14 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_grey_sleep.png" className={className} />
);

export const PeekingOrangeCatImg = ({ className = 'w-14 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_orange_peek.png" className={className} />
);

export const PeekingCalicoCatImg = ({ className = 'w-11 h-6' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_calico_peek.png" className={className} />
);

export const YarnPinkImg = ({ className = 'w-8 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/yarn_pink.png" className={className} />
);

export const TallPottedPlantImg = ({ className = 'w-11 h-12' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/plant_tall.png" className={className} />
);

export const SmallSucculentImg = ({ className = 'w-7 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/plant_succulent.png" className={className} />
);

export const BooksMouseImg = ({ className = 'w-9 h-10' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/mouse_books.png" className={className} />
);

export const RetroMonitorImg = ({ className = 'w-9 h-9' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/retro_monitor.png" className={className} />
);

export const CatMugImg = ({ className = 'w-7 h-9' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/cat_mug.png" className={className} />
);

export const FishCatSproutImg = ({ className = 'w-10 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/fish_cat_sprout.png" className={className} />
);

export const PawCoasterImg = ({ className = 'w-7 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/paw_coaster.png" className={className} />
);

export const DrapedCreamBlanketImg = ({
  className = 'w-20 h-20',
}: DecorProps) => (
  <PixelPropImg src="/assets/sprites/blanket_draped.png" className={className} />
);

export const FringedKnitThrowImg = ({ className = 'w-24 h-20' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/throw_fringed.png" className={className} />
);

export const CatBuntingImg = ({ className = 'w-44 h-11' }: DecorProps) => (
  <PixelPropImg
    src="/assets/sprites/bunting_cat.png"
    className={`object-fill ${className}`}
  />
);

export const BlueButterflyImg = ({ className = 'w-5 h-4' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/butterfly_blue.png" className={className} />
);

export const GoldButterflyImg = ({ className = 'w-5 h-4' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/butterfly_gold.png" className={className} />
);

export const HangingFeathersImg = ({ className = 'w-7 h-12' }: DecorProps) => (
  <PixelPropImg
    src="/assets/sprites/feathers_hanging.png"
    className={className}
  />
);

export const HeroCozyCrateImg = ({
  alt = 'Cozy pixel cats curled inside a wooden crate',
  className = 'w-28 h-28',
}: DecorProps & { readonly alt?: string }) => (
  <PixelPropImg
    src="/assets/textures/hero_cozy_crate.png"
    alt={alt}
    className={className}
  />
);

/* --- Structural & Lighting Crisp Pixel SVGs --- */

/** Carved wooden square corner medallion with recessed pink-tan paw print */
export const PawCornerCap = ({ className = 'w-5 h-5' }: DecorProps) => (
  <svg
    viewBox="0 0 14 14"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="1" y="0" width="12" height="1" fill="#1A110C" />
    <rect x="0" y="1" width="1" height="12" fill="#1A110C" />
    <rect x="13" y="1" width="1" height="12" fill="#1A110C" />
    <rect x="1" y="13" width="12" height="1" fill="#1A110C" />
    <rect x="1" y="1" width="12" height="12" fill="#9D623F" />
    <rect x="2" y="2" width="10" height="1" fill="#BC7D53" />
    <rect x="2" y="11" width="10" height="1" fill="#6F4127" />
    <rect x="3" y="3" width="8" height="8" fill="#5D3520" />
    <rect x="4" y="4" width="2" height="2" fill="#E39D7B" />
    <rect x="6" y="3" width="2" height="2" fill="#E39D7B" />
    <rect x="8" y="4" width="2" height="2" fill="#E39D7B" />
    <rect x="5" y="7" width="4" height="3" fill="#E39D7B" />
    <rect x="4" y="8" width="6" height="2" fill="#D58966" />
  </svg>
);

export const PixelSparkle = ({ className = 'w-4 h-4' }: DecorProps) => (
  <svg
    viewBox="0 0 11 11"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="0" width="1" height="11" fill="#F4C86A" />
    <rect x="0" y="5" width="11" height="1" fill="#F4C86A" />
    <rect x="4" y="3" width="3" height="5" fill="#F4C86A" />
    <rect x="3" y="4" width="5" height="3" fill="#F4C86A" />
    <rect x="4" y="4" width="3" height="3" fill="#FFF3C4" />
  </svg>
);

export const PawSticker = ({ className = 'w-4 h-4' }: DecorProps) => (
  <svg
    viewBox="0 0 10 10"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="2" height="2" fill="#FAF0DC" />
    <rect x="4" y="1" width="2" height="2" fill="#FAF0DC" />
    <rect x="6" y="2" width="2" height="2" fill="#FAF0DC" />
    <rect x="3" y="5" width="4" height="3" fill="#FAF0DC" />
    <rect x="2" y="6" width="6" height="2" fill="#EAD5B0" />
  </svg>
);

export const PawButtonIcon = ({ className = 'w-4 h-4' }: DecorProps) => (
  <svg
    viewBox="0 0 12 12"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="2" height="2" fill="currentColor" />
    <rect x="5" y="1" width="2" height="2" fill="currentColor" />
    <rect x="8" y="2" width="2" height="2" fill="currentColor" />
    <rect x="3" y="5" width="6" height="4" fill="currentColor" />
    <rect x="2" y="7" width="8" height="2" fill="currentColor" />
  </svg>
);

export const LadybugDecor = ({ className = 'w-3.5 h-3.5' }: DecorProps) => (
  <svg
    viewBox="0 0 10 10"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="3" y="1" width="4" height="2" fill="#1A110C" />
    <rect x="2" y="3" width="6" height="5" fill="#1A110C" />
    <rect x="3" y="4" width="4" height="3" fill="#D94B43" />
    <rect x="4" y="4" width="1" height="1" fill="#1A110C" />
    <rect x="6" y="5" width="1" height="1" fill="#1A110C" />
  </svg>
);

/** Version 1 (Desktop Craft Room): Left & right curved Edison fairy light strings under the top shelf */
export const CraftFairyLightsBar = ({
  className = 'w-full h-12',
  finaleActive = false,
}: DecorProps & { readonly finaleActive?: boolean }) => (
  <svg
    viewBox="0 0 240 42"
    preserveAspectRatio="none"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Left swooping cable + 5 glowing warm Edison bulbs */}
    <path
      d="M 2 2 Q 26 24 62 12"
      fill="none"
      stroke="#1A110C"
      strokeWidth="2"
    />
    <path
      d="M 2 2 Q 10 28 24 34"
      fill="none"
      stroke="#1A110C"
      strokeWidth="1.5"
    />
    {/* Right swooping cable + 5 glowing warm Edison bulbs */}
    <path
      d="M 238 2 Q 214 24 178 12"
      fill="none"
      stroke="#1A110C"
      strokeWidth="2"
    />
    <path
      d="M 238 2 Q 230 28 216 34"
      fill="none"
      stroke="#1A110C"
      strokeWidth="1.5"
    />
    {[
      { x: 10, y: 18 },
      { x: 24, y: 18 },
      { x: 40, y: 17 },
      { x: 54, y: 14 },
      { x: 18, y: 31 },
      { x: 184, y: 14 },
      { x: 200, y: 17 },
      { x: 216, y: 18 },
      { x: 228, y: 18 },
      { x: 220, y: 31 },
    ].map((b, idx) => (
      <g
        key={`${b.x}-${b.y}`}
        className={finaleActive ? 'animate-finale-bulb' : 'animate-fairy-glow'}
        style={
          finaleActive
            ? { opacity: 0.45, animationDelay: `${idx * 70}ms` }
            : undefined
        }
      >
        <circle cx={b.x} cy={b.y} r="6" fill="#F4B856" opacity="0.28" />
        <rect x={b.x - 1} y={b.y - 4} width="2" height="2" fill="#3B3533" />
        <rect x={b.x - 2} y={b.y - 2} width="4" height="4" fill="#F4C15A" />
        <rect x={b.x - 1} y={b.y - 1} width="2" height="2" fill="#FFF3C4" />
      </g>
    ))}
  </svg>
);

/** Version 3 (Mobile Pocket Cozy): 4 hanging brass lanterns on dark cord */
export const LanternGarlandBar = ({
  className = 'w-full h-7',
  finaleActive = false,
}: DecorProps & { readonly finaleActive?: boolean }) => (
  <svg
    viewBox="0 0 200 26"
    preserveAspectRatio="none"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="0" y="2" width="200" height="2" fill="#1A110C" />
    {[18, 52, 134, 168].map((x, idx) => (
      <g
        key={x}
        className={finaleActive ? 'animate-finale-bulb' : 'animate-fairy-glow'}
        style={
          finaleActive
            ? { opacity: 0.45, animationDelay: `${idx * 85}ms` }
            : undefined
        }
      >
        <circle cx={x + 4} cy="15" r="9" fill="#F4B856" opacity="0.24" />
        <rect x={x + 3} y="3" width="2" height="4" fill="#1A110C" />
        <rect x={x} y="7" width="8" height="2" fill="#1A110C" />
        <rect x={x + 1} y="9" width="6" height="10" fill="#1A110C" />
        <rect x={x + 2} y="9" width="4" height="8" fill="#F4C15A" />
        <rect x={x + 3} y="10" width="2" height="5" fill="#FFF3C4" />
        <rect x={x} y="18" width="8" height="2" fill="#4B2D1E" />
      </g>
    ))}
  </svg>
);
