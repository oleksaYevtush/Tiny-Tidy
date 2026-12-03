export type MeowVariant = 'amber' | 'cream' | 'sage' | 'terracotta';
export type MeowIconType = 'heart' | 'note' | 'sparkle' | 'zzz';

export type MeowBurst = {
  readonly id: number;
  readonly text: string;
  readonly xPercent: number;
  readonly yPercent: number;
  readonly driftPx: number;
  readonly variant: MeowVariant;
  readonly icon: MeowIconType;
};

type MeowOverlayProps = {
  readonly meows: readonly MeowBurst[];
};

const VARIANT_CLASSES: Record<
  MeowVariant,
  { readonly bg: string; readonly tail: string; readonly text: string }
> = {
  cream: {
    bg: 'bg-[#FAF0DC]',
    tail: 'bg-[#FAF0DC]',
    text: 'text-[#1A110C]',
  },
  amber: {
    bg: 'bg-[#F4B856]',
    tail: 'bg-[#F4B856]',
    text: 'text-[#1A110C]',
  },
  sage: {
    bg: 'bg-[#94BEA7]',
    tail: 'bg-[#94BEA7]',
    text: 'text-[#1A110C]',
  },
  terracotta: {
    bg: 'bg-[#E88E52]',
    tail: 'bg-[#E88E52]',
    text: 'text-[#1A110C]',
  },
};

const MeowPixelIcon = ({ icon }: { readonly icon: MeowIconType }) => {
  switch (icon) {
    case 'heart':
      return (
        <svg
          viewBox="0 0 9 8"
          className="pixel-crisp w-3 h-2.5 shrink-0"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="1" y="1" width="2" height="1" fill="#B33F3A" />
          <rect x="6" y="1" width="2" height="1" fill="#B33F3A" />
          <rect x="0" y="2" width="4" height="2" fill="#D65249" />
          <rect x="5" y="2" width="4" height="2" fill="#D65249" />
          <rect x="4" y="3" width="1" height="1" fill="#D65249" />
          <rect x="1" y="4" width="7" height="1" fill="#D65249" />
          <rect x="2" y="5" width="5" height="1" fill="#B33F3A" />
          <rect x="3" y="6" width="3" height="1" fill="#B33F3A" />
          <rect x="4" y="7" width="1" height="1" fill="#1A110C" />
        </svg>
      );
    case 'note':
      return (
        <svg
          viewBox="0 0 8 8"
          className="pixel-crisp w-2.5 h-2.5 shrink-0"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="3" y="1" width="4" height="1" fill="#1A110C" />
          <rect x="3" y="2" width="1" height="4" fill="#1A110C" />
          <rect x="6" y="2" width="1" height="3" fill="#1A110C" />
          <rect x="1" y="5" width="3" height="2" fill="#543728" />
          <rect x="4" y="4" width="3" height="2" fill="#543728" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg
          viewBox="0 0 8 8"
          className="pixel-crisp w-2.5 h-2.5 shrink-0"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="3" y="0" width="2" height="8" fill="#1A110C" />
          <rect x="0" y="3" width="8" height="2" fill="#1A110C" />
          <rect x="3" y="1" width="2" height="6" fill="#FFDC8A" />
          <rect x="1" y="3" width="6" height="2" fill="#FFDC8A" />
        </svg>
      );
    case 'zzz':
      return (
        <svg
          viewBox="0 0 9 8"
          className="pixel-crisp w-3 h-2.5 shrink-0"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="0" y="1" width="4" height="1" fill="#3D281D" />
          <rect x="2" y="2" width="1" height="1" fill="#3D281D" />
          <rect x="1" y="3" width="1" height="1" fill="#3D281D" />
          <rect x="0" y="4" width="4" height="1" fill="#3D281D" />
          <rect x="5" y="3" width="4" height="1" fill="#543728" />
          <rect x="7" y="4" width="1" height="1" fill="#543728" />
          <rect x="6" y="5" width="1" height="1" fill="#543728" />
          <rect x="5" y="6" width="4" height="1" fill="#543728" />
        </svg>
      );
  }
};

export const MeowOverlay = ({ meows }: MeowOverlayProps) => {
  if (meows.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
    >
      {meows.map((meow) => {
        const style = VARIANT_CLASSES[meow.variant];
        return (
          <div
            key={meow.id}
            className="absolute"
            style={{
              left: `calc(${meow.xPercent}% + ${meow.driftPx}px)`,
              top: `${meow.yPercent}%`,
            }}
          >
            <div className="animate-meow-float relative flex flex-col items-center">
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 border-2 border-[#1A110C] shadow-[2px_2px_0_#1A110C] whitespace-nowrap ${style.bg} ${style.text}`}
              >
                <MeowPixelIcon icon={meow.icon} />
                <span className="pixel-heading text-[11px] sm:text-xs font-black leading-none tracking-tight">
                  {meow.text}
                </span>
              </div>
              {/* Pixel speech bubble tail */}
              <div className="flex flex-col items-center -mt-0.5">
                <span
                  className={`block w-2.5 h-1.5 border-x-2 border-[#1A110C] ${style.tail}`}
                />
                <span className="block w-1.5 h-1 bg-[#1A110C]" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
