type IconProps = {
  readonly className?: string;
};

export const LogoSuitcaseIcon = ({ className = 'w-7 h-7' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Cozy pixel kitty peeking from a walnut attic crate */}
    <rect x="4" y="1" width="2" height="2" fill="#1A110C" />
    <rect x="10" y="1" width="2" height="2" fill="#1A110C" />
    <rect x="5" y="2" width="1" height="2" fill="#E88E52" />
    <rect x="10" y="2" width="1" height="2" fill="#E88E52" />
    <rect x="4" y="3" width="8" height="4" fill="#1A110C" />
    <rect x="5" y="3" width="6" height="4" fill="#E88E52" />
    <rect x="6" y="4" width="1" height="1" fill="#1A110C" />
    <rect x="9" y="4" width="1" height="1" fill="#1A110C" />
    <rect x="7" y="5" width="2" height="1" fill="#FAF0DC" />
    {/* Walnut crate box */}
    <rect x="2" y="7" width="12" height="1" fill="#1A110C" />
    <rect x="1" y="8" width="1" height="6" fill="#1A110C" />
    <rect x="14" y="8" width="1" height="6" fill="#1A110C" />
    <rect x="2" y="14" width="12" height="1" fill="#1A110C" />
    <rect x="2" y="8" width="12" height="6" fill="#6E4833" />
    <rect x="2" y="12" width="12" height="2" fill="#543728" />
    {/* Brass corner clasps & paws */}
    <rect x="4" y="8" width="2" height="6" fill="#D66D3A" />
    <rect x="10" y="8" width="2" height="6" fill="#D66D3A" />
    <rect x="7" y="8" width="2" height="2" fill="#F4B856" />
    <rect x="5" y="7" width="2" height="1" fill="#FAF0DC" />
    <rect x="9" y="7" width="2" height="1" fill="#FAF0DC" />
  </svg>
);

type FairyLightsProps = IconProps & {
  readonly finaleActive?: boolean;
};

export const FairyLightsGarland = ({
  className = 'w-full h-5',
  finaleActive = false,
}: FairyLightsProps) => (
  <svg
    viewBox="0 0 160 12"
    preserveAspectRatio="none"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Draped dark cable */}
    <rect x="0" y="2" width="160" height="1" fill="#1A110C" />
    <rect x="16" y="3" width="24" height="1" fill="#1A110C" />
    <rect x="64" y="3" width="32" height="1" fill="#1A110C" />
    <rect x="118" y="3" width="26" height="1" fill="#1A110C" />
    {/* Warm glowing Edison bulbs */}
    {[
      { x: 10, c: '#F4B856' },
      { x: 26, c: '#FFDC8A' },
      { x: 42, c: '#E88E52' },
      { x: 58, c: '#F4B856' },
      { x: 74, c: '#FFDC8A' },
      { x: 90, c: '#F4B856' },
      { x: 106, c: '#E88E52' },
      { x: 122, c: '#FFDC8A' },
      { x: 138, c: '#F4B856' },
      { x: 152, c: '#FFDC8A' },
    ].map((bulb, index) => (
      <g key={bulb.x}>
        <rect x={bulb.x} y="3" width="2" height="2" fill="#4B4642" />
        <g
          className={finaleActive ? 'animate-finale-bulb' : 'animate-fairy-glow'}
          style={
            finaleActive
              ? {
                  opacity: 0.45,
                  animationDelay: `${index * 80}ms`,
                }
              : undefined
          }
        >
          <rect x={bulb.x - 1} y="5" width="4" height="4" fill={bulb.c} />
          <rect x={bulb.x} y="6" width="2" height="2" fill="#FAF0DC" />
        </g>
      </g>
    ))}
  </svg>
);

export const RotateIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="2" width="6" height="2" fill="currentColor" />
    <rect x="3" y="4" width="2" height="2" fill="currentColor" />
    <rect x="11" y="4" width="2" height="2" fill="currentColor" />
    <rect x="10" y="1" width="2" height="3" fill="currentColor" />
    <rect x="12" y="5" width="2" height="2" fill="currentColor" />
    <rect x="2" y="6" width="2" height="5" fill="currentColor" />
    <rect x="4" y="11" width="2" height="2" fill="currentColor" />
    <rect x="6" y="12" width="5" height="2" fill="currentColor" />
    <rect x="11" y="10" width="2" height="2" fill="currentColor" />
  </svg>
);

export const UndoIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="2" width="2" height="2" fill="currentColor" />
    <rect x="3" y="4" width="2" height="2" fill="currentColor" />
    <rect x="1" y="6" width="10" height="2" fill="currentColor" />
    <rect x="3" y="8" width="2" height="2" fill="currentColor" />
    <rect x="5" y="10" width="2" height="2" fill="currentColor" />
    <rect x="11" y="7" width="2" height="5" fill="currentColor" />
    <rect x="7" y="12" width="5" height="2" fill="currentColor" />
  </svg>
);

export const HintIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="6" y="1" width="4" height="2" fill="currentColor" />
    <rect x="4" y="3" width="8" height="2" fill="currentColor" />
    <rect x="3" y="5" width="10" height="3" fill="#FFDC8A" />
    <rect x="3" y="5" width="2" height="3" fill="currentColor" />
    <rect x="11" y="5" width="2" height="3" fill="currentColor" />
    <rect x="5" y="8" width="6" height="2" fill="currentColor" />
    <rect x="6" y="11" width="4" height="2" fill="currentColor" />
    <rect x="7" y="13" width="2" height="2" fill="currentColor" />
  </svg>
);

export const ResetIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="4" y="2" width="8" height="2" fill="currentColor" />
    <rect x="2" y="4" width="2" height="6" fill="currentColor" />
    <rect x="12" y="4" width="2" height="6" fill="currentColor" />
    <rect x="4" y="11" width="7" height="2" fill="currentColor" />
    <rect x="10" y="9" width="2" height="5" fill="currentColor" />
    <rect x="12" y="10" width="2" height="2" fill="currentColor" />
  </svg>
);

export const SoundOnIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="6" width="3" height="4" fill="currentColor" />
    <rect x="5" y="4" width="2" height="8" fill="currentColor" />
    <rect x="7" y="2" width="2" height="12" fill="currentColor" />
    <rect x="11" y="5" width="1" height="6" fill="currentColor" />
    <rect x="13" y="3" width="1" height="10" fill="currentColor" />
  </svg>
);

export const SoundOffIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="6" width="3" height="4" fill="currentColor" />
    <rect x="5" y="4" width="2" height="8" fill="currentColor" />
    <rect x="7" y="2" width="2" height="12" fill="currentColor" />
    <rect x="11" y="5" width="1" height="2" fill="#D95F59" />
    <rect x="13" y="5" width="1" height="2" fill="#D95F59" />
    <rect x="12" y="7" width="1" height="2" fill="#D95F59" />
    <rect x="11" y="9" width="1" height="2" fill="#D95F59" />
    <rect x="13" y="9" width="1" height="2" fill="#D95F59" />
  </svg>
);

export const StarIcon = ({
  filled,
  className = 'w-6 h-6',
}: IconProps & { readonly filled: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="2" fill="#1A110C" />
    <rect x="6" y="3" width="4" height="2" fill={filled ? '#F4B856' : '#543728'} />
    <rect x="1" y="5" width="14" height="2" fill={filled ? '#F4B856' : '#543728'} />
    <rect x="3" y="7" width="10" height="2" fill={filled ? '#F4B856' : '#543728'} />
    <rect x="4" y="9" width="8" height="2" fill={filled ? '#D98C34' : '#3D281D'} />
    <rect x="3" y="11" width="4" height="2" fill={filled ? '#D98C34' : '#3D281D'} />
    <rect x="9" y="11" width="4" height="2" fill={filled ? '#D98C34' : '#3D281D'} />
    <rect x="2" y="13" width="3" height="2" fill="#1A110C" />
    <rect x="11" y="13" width="3" height="2" fill="#1A110C" />
    <rect x="7" y="3" width="2" height="3" fill={filled ? '#FFDC8A' : '#6E4833'} />
  </svg>
);

export const SparkleIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 12 12"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="10" fill="#F4B856" />
    <rect x="1" y="5" width="10" height="2" fill="#F4B856" />
    <rect x="4" y="4" width="4" height="4" fill="#FFDC8A" />
  </svg>
);

export const CloseIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 16 16"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="2" height="2" fill="currentColor" />
    <rect x="11" y="3" width="2" height="2" fill="currentColor" />
    <rect x="5" y="5" width="2" height="2" fill="currentColor" />
    <rect x="9" y="5" width="2" height="2" fill="currentColor" />
    <rect x="7" y="7" width="2" height="2" fill="currentColor" />
    <rect x="5" y="9" width="2" height="2" fill="currentColor" />
    <rect x="9" y="9" width="2" height="2" fill="currentColor" />
    <rect x="3" y="11" width="2" height="2" fill="currentColor" />
    <rect x="11" y="11" width="2" height="2" fill="currentColor" />
  </svg>
);

