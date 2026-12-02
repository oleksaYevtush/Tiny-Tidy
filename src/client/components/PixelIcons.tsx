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
    <rect x="5" y="1" width="6" height="1" fill="#2D3548" />
    <rect x="4" y="2" width="1" height="2" fill="#2D3548" />
    <rect x="11" y="2" width="1" height="2" fill="#2D3548" />
    <rect x="5" y="2" width="6" height="1" fill="#8C6245" />
    <rect x="2" y="4" width="12" height="1" fill="#2D3548" />
    <rect x="1" y="5" width="1" height="9" fill="#2D3548" />
    <rect x="14" y="5" width="1" height="9" fill="#2D3548" />
    <rect x="2" y="14" width="12" height="1" fill="#2D3548" />
    <rect x="2" y="5" width="12" height="9" fill="#E9BFCB" />
    <rect x="2" y="12" width="12" height="2" fill="#C98FA0" />
    <rect x="4" y="5" width="2" height="9" fill="#F1D9A8" />
    <rect x="10" y="5" width="2" height="9" fill="#F1D9A8" />
    <rect x="4" y="8" width="2" height="2" fill="#52617C" />
    <rect x="10" y="8" width="2" height="2" fill="#52617C" />
    <rect x="7" y="7" width="2" height="2" fill="#A9CDBE" />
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
    <rect x="3" y="5" width="10" height="3" fill="#F1D9A8" />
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
    <rect x="11" y="5" width="1" height="2" fill="#D95F76" />
    <rect x="13" y="5" width="1" height="2" fill="#D95F76" />
    <rect x="12" y="7" width="1" height="2" fill="#D95F76" />
    <rect x="11" y="9" width="1" height="2" fill="#D95F76" />
    <rect x="13" y="9" width="1" height="2" fill="#D95F76" />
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
    <rect x="7" y="1" width="2" height="2" fill="#2D3548" />
    <rect x="6" y="3" width="4" height="2" fill={filled ? '#F1D9A8' : '#D9D3C7'} />
    <rect x="1" y="5" width="14" height="2" fill={filled ? '#F1D9A8' : '#D9D3C7'} />
    <rect x="3" y="7" width="10" height="2" fill={filled ? '#F1D9A8' : '#D9D3C7'} />
    <rect x="4" y="9" width="8" height="2" fill={filled ? '#CFAF72' : '#BEB7AA'} />
    <rect x="3" y="11" width="4" height="2" fill={filled ? '#CFAF72' : '#BEB7AA'} />
    <rect x="9" y="11" width="4" height="2" fill={filled ? '#CFAF72' : '#BEB7AA'} />
    <rect x="2" y="13" width="3" height="2" fill="#2D3548" />
    <rect x="11" y="13" width="3" height="2" fill="#2D3548" />
    <rect x="7" y="3" width="2" height="3" fill={filled ? '#FFFDF8' : '#E8E3D9'} />
  </svg>
);

export const SparkleIcon = ({ className = 'w-4 h-4' }: IconProps) => (
  <svg
    viewBox="0 0 12 12"
    className={`pixel-crisp ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="10" fill="#F1D9A8" />
    <rect x="1" y="5" width="10" height="2" fill="#F1D9A8" />
    <rect x="4" y="4" width="4" height="4" fill="#FFFDF8" />
  </svg>
);
