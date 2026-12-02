import {
  getShapeBounds,
  rotateShape,
  type GameItem,
  type Rotation,
  type SpriteId,
} from '../../shared/game/index.ts';

type ItemSpriteProps = {
  readonly item: GameItem;
  readonly rotation: Rotation;
  readonly className?: string;
};

const CELL_PX = 16;

const HoodieArtwork = () => (
  <g>
    <rect x="3" y="2" width="26" height="28" fill="#2D3548" />
    <rect x="2" y="5" width="28" height="22" fill="#2D3548" />
    <rect x="4" y="4" width="24" height="24" fill="#E9BFCB" />
    <rect x="4" y="25" width="24" height="3" fill="#C98FA0" />
    <rect x="25" y="6" width="3" height="20" fill="#C98FA0" />
    <rect x="8" y="8" width="1" height="17" fill="#2D3548" />
    <rect x="23" y="8" width="1" height="17" fill="#2D3548" />
    <rect x="8" y="3" width="16" height="7" fill="#F5DCE3" />
    <rect x="10" y="5" width="12" height="4" fill="#C98FA0" />
    <rect x="9" y="9" width="14" height="1" fill="#2D3548" />
    <rect x="13" y="9" width="1" height="5" fill="#F1D9A8" />
    <rect x="18" y="9" width="1" height="5" fill="#F1D9A8" />
    <rect x="13" y="14" width="1" height="1" fill="#2D3548" />
    <rect x="18" y="14" width="1" height="1" fill="#2D3548" />
    <rect x="11" y="18" width="10" height="6" fill="#F5DCE3" />
    <rect x="11" y="23" width="10" height="1" fill="#C98FA0" />
    <rect x="10" y="18" width="1" height="6" fill="#2D3548" />
    <rect x="21" y="18" width="1" height="6" fill="#2D3548" />
    <rect x="11" y="17" width="10" height="1" fill="#2D3548" />
  </g>
);

const BookArtwork = () => (
  <g>
    <rect x="3" y="2" width="42" height="28" fill="#2D3548" />
    <rect x="6" y="25" width="37" height="3" fill="#F1D9A8" />
    <rect x="41" y="5" width="3" height="21" fill="#FBF0D6" />
    <rect x="7" y="26" width="34" height="1" fill="#CFAF72" />
    <rect x="4" y="3" width="38" height="23" fill="#B8B5DC" />
    <rect x="4" y="23" width="38" height="3" fill="#8E8AB8" />
    <rect x="4" y="3" width="6" height="23" fill="#8E8AB8" />
    <rect x="10" y="3" width="1" height="23" fill="#2D3548" />
    <rect x="14" y="7" width="23" height="9" fill="#D7D5EE" />
    <rect x="14" y="7" width="23" height="1" fill="#FFFDF8" />
    <rect x="17" y="10" width="16" height="2" fill="#52617C" />
    <rect x="17" y="13" width="11" height="1" fill="#52617C" />
    <rect x="33" y="25" width="4" height="5" fill="#A9CDBE" />
    <rect x="33" y="29" width="1" height="1" fill="#2D3548" />
    <rect x="36" y="29" width="1" height="1" fill="#2D3548" />
  </g>
);

const ChargerArtwork = () => (
  <g>
    <rect x="1" y="5" width="2" height="2" fill="#52617C" />
    <rect x="1" y="9" width="2" height="2" fill="#52617C" />
    <rect x="3" y="2" width="12" height="12" fill="#2D3548" />
    <rect x="4" y="3" width="10" height="10" fill="#F1D9A8" />
    <rect x="4" y="11" width="10" height="2" fill="#CFAF72" />
    <rect x="5" y="4" width="6" height="2" fill="#FBF0D6" />
    <rect x="11" y="5" width="2" height="2" fill="#A9CDBE" />
    <rect x="15" y="7" width="3" height="2" fill="#2D3548" />
    <rect x="18" y="3" width="11" height="10" fill="#2D3548" />
    <rect x="19" y="4" width="9" height="8" fill="#52617C" />
    <rect x="21" y="6" width="5" height="4" fill="#FDF7EC" />
    <rect x="20" y="5" width="7" height="1" fill="#7585A3" />
    <rect x="22" y="3" width="3" height="10" fill="#A9CDBE" />
    <rect x="22" y="3" width="3" height="1" fill="#2D3548" />
    <rect x="22" y="12" width="3" height="1" fill="#2D3548" />
  </g>
);

const SocksArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (1,1). Cell (0,1) stays empty. */}
    <rect x="2" y="3" width="27" height="11" fill="#2D3548" />
    <rect x="18" y="12" width="11" height="18" fill="#2D3548" />
    <rect x="3" y="4" width="25" height="9" fill="#A9CDBE" />
    <rect x="19" y="12" width="9" height="17" fill="#A9CDBE" />
    <rect x="3" y="11" width="16" height="2" fill="#79A694" />
    <rect x="26" y="5" width="2" height="24" fill="#79A694" />
    <rect x="3" y="4" width="5" height="9" fill="#F1D9A8" />
    <rect x="5" y="4" width="1" height="9" fill="#CFAF72" />
    <rect x="8" y="4" width="1" height="9" fill="#52617C" />
    <rect x="22" y="5" width="5" height="5" fill="#F1D9A8" />
    <rect x="19" y="24" width="9" height="5" fill="#F1D9A8" />
    <rect x="19" y="27" width="9" height="2" fill="#CFAF72" />
    <rect x="19" y="19" width="9" height="2" fill="#FBF0D6" />
  </g>
);

const ToiletryPouchArtwork = () => (
  <g>
    {/* Occupies (0,0), (0,1), (1,1). Cell (1,0) stays empty. */}
    <rect x="3" y="2" width="5" height="14" fill="#2D3548" />
    <rect x="4" y="3" width="3" height="12" fill="#A9CDBE" />
    <rect x="4" y="3" width="3" height="3" fill="#FFFDF8" />
    <rect x="9" y="4" width="5" height="12" fill="#2D3548" />
    <rect x="10" y="5" width="3" height="10" fill="#F1D9A8" />
    <rect x="10" y="5" width="3" height="2" fill="#52617C" />
    <rect x="2" y="16" width="28" height="14" fill="#2D3548" />
    <rect x="3" y="17" width="26" height="12" fill="#E9BFCB" />
    <rect x="3" y="27" width="26" height="2" fill="#C98FA0" />
    <rect x="27" y="18" width="2" height="10" fill="#C98FA0" />
    <rect x="3" y="19" width="26" height="2" fill="#52617C" />
    <rect x="24" y="18" width="4" height="3" fill="#F1D9A8" />
    <rect x="7" y="23" width="10" height="4" fill="#F5DCE3" />
    <rect x="9" y="24" width="6" height="2" fill="#B8B5DC" />
  </g>
);

const PhoneArtwork = () => (
  <g>
    <rect x="2" y="2" width="28" height="12" fill="#2D3548" />
    <rect x="3" y="3" width="26" height="10" fill="#52617C" />
    <rect x="3" y="11" width="26" height="2" fill="#3B465C" />
    <rect x="5" y="4" width="19" height="8" fill="#B8B5DC" />
    <rect x="6" y="5" width="17" height="6" fill="#D7D5EE" />
    <rect x="7" y="6" width="3" height="1" fill="#FFFDF8" />
    <rect x="7" y="7" width="2" height="1" fill="#FFFDF8" />
    <rect x="14" y="6" width="4" height="4" fill="#E9BFCB" />
    <rect x="15" y="7" width="2" height="2" fill="#F1D9A8" />
    <rect x="25" y="7" width="2" height="2" fill="#F1D9A8" />
  </g>
);

const CameraArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (0,1). Cell (1,1) stays empty. */}
    <rect x="2" y="3" width="28" height="12" fill="#2D3548" />
    <rect x="3" y="15" width="10" height="13" fill="#2D3548" />
    {/* Cream & midnight camera body across (0,0) and (1,0) */}
    <rect x="3" y="4" width="26" height="10" fill="#F1D9A8" />
    <rect x="3" y="4" width="26" height="3" fill="#52617C" />
    <rect x="22" y="2" width="5" height="2" fill="#2D3548" />
    <rect x="23" y="2" width="3" height="1" fill="#E9BFCB" />
    {/* Viewfinder & flash */}
    <rect x="18" y="5" width="4" height="3" fill="#FFFDF8" />
    <rect x="24" y="8" width="4" height="4" fill="#52617C" />
    {/* Lens barrel extending into (0,1) */}
    <rect x="4" y="11" width="8" height="16" fill="#52617C" />
    <rect x="5" y="13" width="6" height="13" fill="#3B465C" />
    <rect x="5" y="22" width="6" height="3" fill="#A9CDBE" />
    <rect x="6" y="15" width="2" height="4" fill="#B8B5DC" />
  </g>
);

const SlippersArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (0,1), (0,2). Cells (1,1) & (1,2) stay empty. */}
    {/* Right slipper nestled horizontally across (0,0)-(1,0) */}
    <rect x="14" y="2" width="16" height="12" fill="#2D3548" />
    <rect x="15" y="3" width="14" height="10" fill="#E9BFCB" />
    <rect x="21" y="4" width="7" height="8" fill="#F5DCE3" />
    <rect x="16" y="4" width="5" height="8" fill="#F1D9A8" />
    {/* Left slipper vertically down (0,0)-(0,1)-(0,2) */}
    <rect x="2" y="3" width="12" height="42" fill="#2D3548" />
    <rect x="3" y="4" width="10" height="40" fill="#E9BFCB" />
    <rect x="3" y="40" width="10" height="4" fill="#C98FA0" />
    <rect x="4" y="6" width="8" height="12" fill="#F1D9A8" />
    <rect x="4" y="22" width="8" height="16" fill="#F5DCE3" />
    <rect x="6" y="25" width="4" height="6" fill="#B8B5DC" />
  </g>
);

const PassportArtwork = () => (
  <g>
    <rect x="2" y="2" width="28" height="12" fill="#2D3548" />
    <rect x="3" y="3" width="26" height="10" fill="#52617C" />
    {/* Boarding pass peeking out on right */}
    <rect x="19" y="4" width="9" height="8" fill="#FFFDF8" />
    <rect x="21" y="6" width="5" height="1" fill="#E9BFCB" />
    <rect x="21" y="8" width="5" height="2" fill="#A9CDBE" />
    {/* Passport cover emblem on left */}
    <rect x="4" y="3" width="15" height="10" fill="#3B465C" />
    <rect x="9" y="5" width="5" height="5" fill="#F1D9A8" />
    <rect x="10" y="6" width="3" height="3" fill="#52617C" />
    <rect x="11" y="5" width="1" height="5" fill="#F1D9A8" />
    <rect x="7" y="11" width="9" height="1" fill="#F1D9A8" />
  </g>
);

const SunglassesArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (2,0), (2,1). Cells (0,1) & (1,1) stay empty. */}
    {/* Top sage case & glasses across (0,0)-(2,0) */}
    <rect x="2" y="2" width="43" height="12" fill="#2D3548" />
    <rect x="3" y="3" width="41" height="10" fill="#A9CDBE" />
    <rect x="3" y="11" width="41" height="2" fill="#79A694" />
    {/* Lenses */}
    <rect x="6" y="5" width="12" height="6" fill="#2D3548" />
    <rect x="7" y="6" width="10" height="4" fill="#52617C" />
    <rect x="8" y="6" width="3" height="2" fill="#B8B5DC" />
    <rect x="18" y="6" width="4" height="2" fill="#2D3548" />
    <rect x="22" y="5" width="12" height="6" fill="#2D3548" />
    <rect x="23" y="6" width="10" height="4" fill="#52617C" />
    <rect x="24" y="6" width="3" height="2" fill="#B8B5DC" />
    {/* Folded temple arm dropping into (2,1) */}
    <rect x="34" y="12" width="11" height="17" fill="#2D3548" />
    <rect x="35" y="12" width="9" height="16" fill="#F1D9A8" />
    <rect x="37" y="14" width="5" height="11" fill="#CFAF72" />
  </g>
);

const SnacksArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (0,1). Cell (1,1) stays empty. */}
    {/* Crinkle snack bag across (0,0) and (1,0) */}
    <rect x="2" y="2" width="28" height="12" fill="#2D3548" />
    <rect x="3" y="3" width="26" height="10" fill="#F1D9A8" />
    <rect x="3" y="3" width="4" height="10" fill="#E9BFCB" />
    <rect x="25" y="3" width="4" height="10" fill="#E9BFCB" />
    <rect x="10" y="5" width="12" height="6" fill="#FFFDF8" />
    <rect x="12" y="7" width="8" height="2" fill="#E9BFCB" />
    {/* Juice carton dropping into (0,1) */}
    <rect x="3" y="14" width="11" height="15" fill="#2D3548" />
    <rect x="4" y="15" width="9" height="13" fill="#A9CDBE" />
    <rect x="4" y="25" width="9" height="3" fill="#79A694" />
    <rect x="6" y="18" width="5" height="5" fill="#FFFDF8" />
    <rect x="11" y="16" width="1" height="4" fill="#F1D9A8" />
  </g>
);

const TeaTinArtwork = () => (
  <g>
    {/* Occupies (0,0), (1,0), (1,1). Cell (0,1) stays empty. */}
    {/* Square sage tea tin in (0,0) */}
    <rect x="2" y="2" width="13" height="12" fill="#2D3548" />
    <rect x="3" y="3" width="11" height="10" fill="#A9CDBE" />
    <rect x="5" y="5" width="7" height="6" fill="#F1D9A8" />
    <rect x="7" y="7" width="3" height="2" fill="#79A694" />
    {/* Travel mug / thermos across (1,0) and (1,1) */}
    <rect x="17" y="3" width="12" height="26" fill="#2D3548" />
    <rect x="18" y="4" width="10" height="24" fill="#B8B5DC" />
    <rect x="18" y="4" width="10" height="4" fill="#52617C" />
    <rect x="18" y="25" width="10" height="3" fill="#8E8AB8" />
    <rect x="20" y="12" width="6" height="8" fill="#FFFDF8" />
    <rect x="21" y="14" width="4" height="4" fill="#A9CDBE" />
  </g>
);

const GenericPieceArtwork = ({
  widthPx,
  heightPx,
  fill,
}: {
  readonly widthPx: number;
  readonly heightPx: number;
  readonly fill: string;
}) => (
  <g>
    <rect x="2" y="2" width={widthPx - 4} height={heightPx - 4} fill="#2D3548" />
    <rect x="3" y="3" width={widthPx - 6} height={heightPx - 6} fill={fill} />
  </g>
);

const renderSpriteArtwork = (
  spriteId: SpriteId,
  baseWidthPx: number,
  baseHeightPx: number
) => {
  switch (spriteId) {
    case 'hoodie':
      return <HoodieArtwork />;
    case 'book':
      return <BookArtwork />;
    case 'charger':
      return <ChargerArtwork />;
    case 'socks':
      return <SocksArtwork />;
    case 'toiletry-pouch':
      return <ToiletryPouchArtwork />;
    case 'phone':
      return <PhoneArtwork />;
    case 'camera':
      return <CameraArtwork />;
    case 'slippers':
      return <SlippersArtwork />;
    case 'passport':
      return <PassportArtwork />;
    case 'sunglasses':
      return <SunglassesArtwork />;
    case 'snacks':
      return <SnacksArtwork />;
    case 'tea-tin':
      return <TeaTinArtwork />;
    default:
      return (
        <GenericPieceArtwork
          widthPx={baseWidthPx}
          heightPx={baseHeightPx}
          fill="#B8B5DC"
        />
      );
  }
};

export const ItemSprite = ({
  item,
  rotation,
  className = 'w-full h-full',
}: ItemSpriteProps) => {
  const baseBounds = getShapeBounds(item.baseCells);
  const rotatedBounds = getShapeBounds(rotateShape(item.baseCells, rotation));

  const baseW = baseBounds.width * CELL_PX;
  const baseH = baseBounds.height * CELL_PX;
  const viewW = rotatedBounds.width * CELL_PX;
  const viewH = rotatedBounds.height * CELL_PX;

  let transform = '';
  if (rotation === 90) {
    transform = `translate(${baseH}, 0) rotate(90)`;
  } else if (rotation === 180) {
    transform = `translate(${baseW}, ${baseH}) rotate(180)`;
  } else if (rotation === 270) {
    transform = `translate(0, ${baseW}) rotate(270)`;
  }

  return (
    <svg
      role="img"
      viewBox={`0 0 ${viewW} ${viewH}`}
      className={`pixel-crisp select-none pointer-events-none ${className}`}
      shapeRendering="crispEdges"
      aria-label={`${item.name} pixel art`}
    >
      <g transform={transform}>
        {renderSpriteArtwork(item.spriteId, baseW, baseH)}
      </g>
    </svg>
  );
};
