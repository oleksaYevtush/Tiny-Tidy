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

/* --- User-Provided Pixel Art PNG Sprites (cleanly separated from baked checkerboards) --- */

export const SleepingOrangeCatImg = ({ className = 'w-16 h-9' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_cat_orange.png" className={className} />
);

export const SleepingGreyCatImg = ({ className = 'w-14 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_cat_grey.png" className={className} />
);

export const PeekingCalicoCatImg = ({ className = 'w-11 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_cat_calico.png" className={className} />
);

export const YarnPinkImg = ({ className = 'w-8 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_yarn.png" className={className} />
);

export const BooksMouseImg = ({ className = 'w-9 h-10' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_mouse_books.png" className={className} />
);

export const RetroMonitorImg = ({ className = 'w-9 h-9' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_pc_monitor.png" className={className} />
);

export const PlantPotOneImg = ({ className = 'w-7 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_plant_1.png" className={className} />
);

export const PlantPotTwoImg = ({ className = 'w-7 h-8' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_plant_2.png" className={className} />
);

export const PlantPotThreeImg = ({ className = 'w-6 h-7' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_plant_3.png" className={className} />
);

export const TallPottedPlantImg = ({ className = 'w-11 h-12' }: DecorProps) => (
  <PixelPropImg src="/assets/sprites/user_plant_tall.png" className={className} />
);

export const LampGarlandImg = ({
  className = 'w-28 h-10',
  finaleActive = false,
}: DecorProps & { readonly finaleActive?: boolean }) => (
  <PixelPropImg
    src="/assets/sprites/user_lamp_garland.png"
    className={`${finaleActive ? 'animate-finale-bulb' : 'animate-fairy-glow'} ${className}`}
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

/** Carved square wooden corner block with recessed 4-toe paw medallion matching the reference */
export const PawCornerCap = ({ className = 'w-7 h-7' }: DecorProps) => (
  <svg
    viewBox="0 0 18 18"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Outer ink border */}
    <rect x="1" y="0" width="16" height="1" fill="#1A110C" />
    <rect x="0" y="1" width="1" height="16" fill="#1A110C" />
    <rect x="17" y="1" width="1" height="16" fill="#1A110C" />
    <rect x="1" y="17" width="16" height="1" fill="#1A110C" />
    {/* Wood block body & bevel */}
    <rect x="1" y="1" width="16" height="16" fill="#9D603B" />
    <rect x="2" y="2" width="14" height="1" fill="#BD7D53" />
    <rect x="2" y="15" width="14" height="1" fill="#6F3F23" />
    <rect x="2" y="2" width="1" height="13" fill="#B27249" />
    <rect x="15" y="3" width="1" height="12" fill="#6F3F23" />
    {/* Dark ink outline around recessed paw */}
    <rect x="3" y="6" width="2" height="2" fill="#2A170E" />
    <rect x="6" y="4" width="2" height="2" fill="#2A170E" />
    <rect x="10" y="4" width="2" height="2" fill="#2A170E" />
    <rect x="13" y="6" width="2" height="2" fill="#2A170E" />
    <rect x="5" y="9" width="8" height="5" fill="#2A170E" />
    <rect x="4" y="10" width="10" height="3" fill="#2A170E" />
    {/* 4 warm peach-tan toes */}
    <rect x="3" y="6" width="2" height="2" fill="#DA9D74" />
    <rect x="6" y="4" width="2" height="2" fill="#DA9D74" />
    <rect x="10" y="4" width="2" height="2" fill="#DA9D74" />
    <rect x="13" y="6" width="2" height="2" fill="#DA9D74" />
    {/* Main pad */}
    <rect x="6" y="9" width="6" height="4" fill="#DA9D74" />
    <rect x="5" y="10" width="8" height="3" fill="#CE8C63" />
    <rect x="7" y="10" width="4" height="2" fill="#E8B088" />
  </svg>
);

/** Light tan 4-toe paw print stamped across the walnut outer mat */
export const WalnutPawPrint = ({ className = 'w-4 h-4' }: DecorProps) => (
  <svg
    viewBox="0 0 12 11"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Subtle dark drop shadow */}
    <rect x="3" y="6" width="6" height="4" fill="#3B2318" />
    {/* 4 toes */}
    <rect x="1" y="3" width="2" height="2" fill="#B89069" />
    <rect x="3" y="1" width="2" height="2" fill="#B89069" />
    <rect x="7" y="1" width="2" height="2" fill="#B89069" />
    <rect x="9" y="3" width="2" height="2" fill="#B89069" />
    {/* Main pad */}
    <rect x="4" y="5" width="4" height="4" fill="#B89069" />
    <rect x="3" y="6" width="6" height="3" fill="#B89069" />
    <rect x="5" y="6" width="2" height="1" fill="#CAA37D" />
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
