import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import {
  buildBoardGrid,
  getShapeBounds,
  rotateShape,
  type GridPosition,
  type LevelConfig,
  type PlacedItem,
  type Rotation,
} from '../../shared/game/index.ts';
import {
  BooksMouseImg,
  LampGarlandImg,
  PawCornerCap,
  PeekingCalicoCatImg,
  PixelSparkle,
  PlantPotOneImg,
  PlantPotThreeImg,
  PlantPotTwoImg,
  RetroMonitorImg,
  SleepingGreyCatImg,
  SleepingOrangeCatImg,
  TallPottedPlantImg,
  WalnutPawPrint,
  YarnPinkImg,
} from './CozyDecor.tsx';
import { GridCell } from './GridCell.tsx';
import { ItemSprite } from './ItemSprite.tsx';
import { MeowOverlay, type MeowBurst } from './MeowOverlay.tsx';

export type BoardPreview = {
  readonly itemId: string;
  readonly position: GridPosition;
  readonly rotation: Rotation;
  readonly cells: readonly GridPosition[];
  readonly valid: boolean;
};

export type PlacedPulse = {
  readonly itemId: string;
  readonly key: number;
};

export type NeighborHeartBurst = {
  readonly id: number;
  readonly pairKey: string;
  readonly midpointX: number;
  readonly midpointY: number;
};

type SuitcaseGridProps = {
  readonly level: LevelConfig;
  readonly placedItems: readonly PlacedItem[];
  readonly selectedItemId: string | null;
  readonly draggingItemId: string | null;
  readonly preview: BoardPreview | null;
  readonly hintCells: readonly GridPosition[];
  readonly meows: readonly MeowBurst[];
  readonly lastPlacedPulse?: PlacedPulse | null | undefined;
  readonly neighborHearts?: readonly NeighborHeartBurst[] | undefined;
  readonly keyboardCursor?: GridPosition | null | undefined;
  readonly finaleActive?: boolean | undefined;
  readonly gridRef?: RefObject<HTMLDivElement | null> | undefined;
  readonly onCellClick?: ((x: number, y: number) => void) | undefined;
  readonly onCellFocus?: ((x: number, y: number) => void) | undefined;
  readonly onPlacedItemPointerDown?:
    | ((
        e: ReactPointerEvent<HTMLElement>,
        placed: PlacedItem,
        cellOffset: GridPosition
      ) => void)
    | undefined;
  readonly onPlacedItemPointerUp?:
    | ((e: ReactPointerEvent<HTMLElement>, placed: PlacedItem) => void)
    | undefined;
  readonly onSelectItem: (itemId: string) => void;
};

const PixelHeart = () => (
  <svg
    viewBox="0 0 9 8"
    className="pixel-crisp w-5 h-4 drop-shadow-[1px_1px_0_#1A110C]"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="1" y="1" width="3" height="1" fill="#1A110C" />
    <rect x="5" y="1" width="3" height="1" fill="#1A110C" />
    <rect x="0" y="2" width="4" height="2" fill="#E95D6F" />
    <rect x="5" y="2" width="4" height="2" fill="#E95D6F" />
    <rect x="1" y="2" width="1" height="1" fill="#FAF0DC" />
    <rect x="1" y="4" width="7" height="1" fill="#E95D6F" />
    <rect x="2" y="5" width="5" height="1" fill="#D64559" />
    <rect x="3" y="6" width="3" height="1" fill="#D64559" />
    <rect x="4" y="7" width="1" height="1" fill="#1A110C" />
  </svg>
);

const CrateLidFinaleOverlay = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
  >
    <div className="animate-crate-lid relative w-full h-full bg-[#7C492C] border-b-4 border-[#1A110C] flex flex-col justify-between p-2.5 shadow-[0_6px_0_rgba(26,17,12,0.45)]">
      <div className="w-full h-2 bg-[#56311D] border border-[#1A110C]" />
      <div className="w-full flex items-center justify-between px-3">
        <div className="w-4 h-4 bg-[#F4B856] border-2 border-[#1A110C]" />
        <div className="px-3 py-1 bg-[#F3E2BD] border-2 border-[#1A110C] rounded-md shadow-[2px_2px_0_#1A110C]">
          <span className="pixel-heading text-[10px] sm:text-xs font-extrabold text-[#1A110C]">
            COZY CRATE
          </span>
        </div>
        <div className="w-4 h-4 bg-[#F4B856] border-2 border-[#1A110C]" />
      </div>
      <div className="w-full h-2.5 bg-[#56311D] border border-[#1A110C]" />
    </div>

    <div className="animate-paw-peek absolute bottom-0 left-1/2 -translate-x-1/2 z-40">
      <svg
        viewBox="0 0 20 14"
        className="pixel-crisp w-12 h-8"
        shapeRendering="crispEdges"
      >
        <rect x="3" y="0" width="14" height="11" fill="#1A110C" />
        <rect x="4" y="1" width="12" height="9" fill="#E88E52" />
        <rect x="4" y="8" width="12" height="3" fill="#FAF0DC" />
        <rect x="7" y="9" width="1" height="2" fill="#1A110C" />
        <rect x="12" y="9" width="1" height="2" fill="#1A110C" />
        <rect x="5" y="10" width="2" height="1" fill="#E99184" />
        <rect x="9" y="10" width="2" height="1" fill="#E99184" />
        <rect x="13" y="10" width="2" height="1" fill="#E99184" />
      </svg>
    </div>
  </div>
);

export const SuitcaseGrid = ({
  level,
  placedItems,
  selectedItemId,
  draggingItemId,
  preview,
  hintCells,
  meows,
  lastPlacedPulse = null,
  neighborHearts = [],
  keyboardCursor = null,
  finaleActive = false,
  gridRef,
  onCellClick,
  onCellFocus,
  onPlacedItemPointerDown,
  onPlacedItemPointerUp,
  onSelectItem,
}: SuitcaseGridProps) => {
  const boardGrid = buildBoardGrid(level, placedItems);

  const previewKeys = new Set(
    preview ? preview.cells.map((c) => `${c.x},${c.y}`) : []
  );
  const hintKeys = new Set(hintCells.map((c) => `${c.x},${c.y}`));

  const shellMaxWidthClass =
    level.cols >= 6
      ? 'max-w-[clamp(18.5rem,94vw,35rem)] lg:max-w-[min(100%,max(18.5rem,calc((100dvh-11.5rem)*1.12)),39rem)]'
      : level.rows >= 5
        ? 'max-w-[clamp(17.5rem,88vw,31rem)] lg:max-w-[min(100%,max(17.5rem,calc((100dvh-11.5rem)*0.9)),34rem)]'
        : 'max-w-[clamp(18.5rem,94vw,33rem)] lg:max-w-[min(100%,max(18rem,calc((100dvh-11.5rem)*1.02)),37rem)]';

  return (
    <div className="flex flex-col items-center w-full">
      {/* Unified Cozy Craft Room Frame (1:1 proportions with reference across all viewports) */}
      <div
        className={`w-full ${shellMaxWidthClass} pl-[7.5%] pr-[3%] pt-[20%] pb-1`}
      >
        <div className="relative w-full craft-wall-mat rounded-b-xl rounded-t-[2px] pl-[6.8%] pr-[9.2%] pt-[8.5%] pb-[8.0%]">
          {/* Subtle top sparkle matching the reference upper sky */}
          <PixelSparkle
            className="pointer-events-none w-[3.2%] aspect-square absolute -top-[19%] left-[21%] opacity-90 z-25"
          />

          {/* Top overhanging wooden shelf + exact 7 user PNG props perched flush along the top */}
          <div
            aria-hidden="true"
            className="wood-shelf pointer-events-none absolute -top-[2.2%] -left-[1.6%] -right-[1.6%] h-[3.8%] min-h-[8px] rounded-[2px] z-25"
          >
            <SleepingOrangeCatImg className="absolute bottom-full translate-y-[4%] left-[4.2%] w-[22.4%]" />
            <YarnPinkImg className="absolute bottom-full translate-y-[7%] left-[27.4%] w-[11.8%]" />
            <PlantPotOneImg className="absolute bottom-full translate-y-[4%] left-[39.8%] w-[11.2%]" />
            <PlantPotTwoImg className="absolute bottom-full translate-y-[4%] left-[52.0%] w-[9.6%]" />
            <BooksMouseImg className="absolute bottom-full translate-y-[4%] left-[62.6%] w-[9.8%]" />
            <PlantPotThreeImg className="absolute bottom-full translate-y-[4%] left-[73.6%] w-[7.9%]" />
            <TallPottedPlantImg className="absolute bottom-full translate-y-[4%] left-[82.4%] w-[16.6%]" />
          </div>

          {/* Left & right draped Edison bulb garlands from user lamp_5516dc93.png */}
          <div aria-hidden="true" className="pointer-events-none">
            <LampGarlandImg
              className="absolute top-[0.5%] -left-[2.2%] w-[29%] -rotate-[12deg] origin-top-right z-20"
              finaleActive={finaleActive}
            />
            <LampGarlandImg
              className="absolute top-[0.5%] -right-[2.2%] w-[29%] -scale-x-100 rotate-[12deg] origin-top-left z-20"
              finaleActive={finaleActive}
            />
          </div>

          {/* Left protruding micro-shelves: CRT Monitor (upper) & Mouse on Books (lower) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[41%] -left-[5.5%] w-[10.8%] z-25 flex flex-col items-center"
          >
            <RetroMonitorImg className="w-[92%] translate-y-[5%]" />
            <div className="wood-shelf w-full aspect-[6/1] min-h-[6px] rounded-[2px]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[66%] -left-[5.5%] w-[10.8%] z-25 flex flex-col items-center"
          >
            <BooksMouseImg className="w-[90%] translate-y-[5%]" />
            <div className="wood-shelf w-full aspect-[6/1] min-h-[6px] rounded-[2px]" />
          </div>

          {/* Exact walnut paw stamps along left, right, and bottom margins */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[75%] bottom-[11%] left-[1.6%] w-[3.6%] flex flex-col justify-between z-10"
          >
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[25%] bottom-[11%] right-[2.2%] w-[3.6%] flex flex-col justify-between z-10"
          >
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[1.6%] left-[1.6%] right-[2.2%] flex items-center justify-between z-10"
          >
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
          </div>

          {/* Inner Honey-Oak Wooden Grid Frame + 4 Carved Paw Medallions + 2 Perched Cats */}
          <div className="wood-frame relative w-full rounded-[3px] p-[5.5%] z-15">
            {/* Grey sleeping cat & Calico peeking cat perched directly on top beam of wooden frame */}
            <div aria-hidden="true" className="pointer-events-none">
              <SleepingGreyCatImg className="absolute bottom-full translate-y-[6%] left-[19%] w-[19.8%] z-25" />
              <PeekingCalicoCatImg className="absolute bottom-full translate-y-[14%] left-[55.5%] w-[13.2%] z-25" />
            </div>

            {/* 4 Carved Square Wooden Paw Corner Medallions */}
            <PawCornerCap className="pointer-events-none absolute -top-[1.5%] -left-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -top-[1.5%] -right-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -bottom-[1.5%] -left-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -bottom-[1.5%] -right-[1.5%] w-[8.5%] aspect-square z-25" />

          <div
            ref={gridRef}
            className="relative w-full overflow-hidden touch-none select-none border-2 border-[#1A110C] bg-[#E7CFA0]"
            style={{
              aspectRatio: `${level.cols} / ${level.rows}`,
            }}
          >
            {/* Base parchment checkerboard grid */}
            <div
              className="grid w-full h-full"
              style={{
                gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
              }}
            >
              {boardGrid.flatMap((row) =>
                row.map((cell) => {
                  const key = `${cell.x},${cell.y}`;
                  let previewState: 'none' | 'valid' | 'invalid' | 'hint' =
                    'none';
                  if (previewKeys.has(key)) {
                    previewState = preview?.valid ? 'valid' : 'invalid';
                  } else if (hintKeys.has(key)) {
                    previewState = 'hint';
                  }
                  const isKeyboardCursor =
                    keyboardCursor !== null &&
                    keyboardCursor.x === cell.x &&
                    keyboardCursor.y === cell.y;
                  return (
                    <GridCell
                      key={key}
                      x={cell.x}
                      y={cell.y}
                      occupiedBy={cell.occupiedBy}
                      previewState={previewState}
                      isKeyboardCursor={isKeyboardCursor}
                      onCellClick={onCellClick}
                      onCellFocus={onCellFocus}
                    />
                  );
                })
              )}
            </div>

            {/* Ghost placement preview */}
            {preview && (() => {
              const previewItem = level.items.find(
                (i) => i.id === preview.itemId
              );
              if (!previewItem) return null;
              const bounds = getShapeBounds(
                rotateShape(previewItem.baseCells, preview.rotation)
              );
              return (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-10 p-0.5 transition-opacity duration-75 ${
                    preview.valid ? 'opacity-80' : 'opacity-50'
                  }`}
                  style={{
                    left: `${(preview.position.x / level.cols) * 100}%`,
                    top: `${(preview.position.y / level.rows) * 100}%`,
                    width: `${(bounds.width / level.cols) * 100}%`,
                    height: `${(bounds.height / level.rows) * 100}%`,
                  }}
                >
                  <ItemSprite
                    item={previewItem}
                    rotation={preview.rotation}
                    animateIdle={false}
                  />
                </div>
              );
            })()}

            {/* Placed cat overlays */}
            {placedItems.map((placed) => {
              const item = level.items.find((i) => i.id === placed.itemId);
              if (!item) return null;
              const isDraggingThis = draggingItemId === placed.itemId;
              const rotatedCells = rotateShape(item.baseCells, placed.rotation);
              const bounds = getShapeBounds(rotatedCells);
              const isSelected =
                selectedItemId === placed.itemId &&
                !isDraggingThis &&
                !finaleActive;
              const isJustPlaced =
                lastPlacedPulse !== null &&
                lastPlacedPulse.itemId === placed.itemId;

              return (
                <div
                  key={placed.itemId}
                  className={`pointer-events-none absolute z-20 p-0.5 transition-opacity duration-75 ${
                    isDraggingThis ? 'opacity-25' : 'opacity-100'
                  }`}
                  style={{
                    left: `${(placed.position.x / level.cols) * 100}%`,
                    top: `${(placed.position.y / level.rows) * 100}%`,
                    width: `${(bounds.width / level.cols) * 100}%`,
                    height: `${(bounds.height / level.rows) * 100}%`,
                  }}
                >
                  {isJustPlaced &&
                    rotatedCells.map((cell) => (
                      <div
                        key={`click-${placed.itemId}-${lastPlacedPulse.key}-${cell.x}-${cell.y}`}
                        aria-hidden="true"
                        className="animate-cat-cell-click pointer-events-none absolute bg-[#FFDC8A]/45 border border-[#F4B856]"
                        style={{
                          left: `${(cell.x / bounds.width) * 100}%`,
                          top: `${(cell.y / bounds.height) * 100}%`,
                          width: `${(1 / bounds.width) * 100}%`,
                          height: `${(1 / bounds.height) * 100}%`,
                        }}
                      />
                    ))}

                  {isSelected && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-1 bg-[#1A110C] opacity-35"
                      style={{ transform: 'translate3d(1px, 3px, 0)' }}
                    />
                  )}

                  <div
                    key={
                      isJustPlaced
                        ? `placed-${placed.itemId}-${lastPlacedPulse.key}`
                        : `steady-${placed.itemId}`
                    }
                    className={`relative w-full h-full ${
                      isJustPlaced ? 'animate-cat-placed' : ''
                    } ${isSelected ? 'drop-shadow-[0_0_0_2px_#F4B856]' : ''}`}
                    style={
                      isSelected
                        ? { transform: 'translate3d(0, -2px, 0)' }
                        : undefined
                    }
                  >
                    <ItemSprite
                      item={item}
                      rotation={placed.rotation}
                      animateIdle={
                        !isSelected &&
                        !isDraggingThis &&
                        !isJustPlaced &&
                        !finaleActive
                      }
                    />
                  </div>

                  {!finaleActive &&
                    rotatedCells.map((cell) => (
                      <button
                        key={`${placed.itemId}-${cell.x}-${cell.y}`}
                        type="button"
                        aria-label={`Select or move ${item.name} (${placed.rotation} degrees). Double-tap or press R to rotate`}
                        onClick={() => onSelectItem(placed.itemId)}
                        onPointerDown={
                          onPlacedItemPointerDown
                            ? (e) => onPlacedItemPointerDown(e, placed, cell)
                            : undefined
                        }
                        onPointerUp={
                          onPlacedItemPointerUp
                            ? (e) => onPlacedItemPointerUp(e, placed)
                            : undefined
                        }
                        className="pointer-events-auto touch-none absolute cursor-grab active:cursor-grabbing bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFDC8A]"
                        style={{
                          left: `${(cell.x / bounds.width) * 100}%`,
                          top: `${(cell.y / bounds.height) * 100}%`,
                          width: `${(1 / bounds.width) * 100}%`,
                          height: `${(1 / bounds.height) * 100}%`,
                        }}
                      />
                    ))}
                </div>
              );
            })}

            {neighborHearts.length > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 overflow-visible"
              >
                {neighborHearts.map((heart) => (
                  <div
                    key={heart.id}
                    className="animate-neighbor-heart absolute"
                    style={{
                      left: `${(heart.midpointX / level.cols) * 100}%`,
                      top: `${Math.max(4, (heart.midpointY / level.rows) * 100 - 4)}%`,
                    }}
                  >
                    <PixelHeart />
                  </div>
                ))}
              </div>
            )}

            {finaleActive && <CrateLidFinaleOverlay />}
          </div>
          <MeowOverlay meows={meows} />
          </div>
        </div>
      </div>
    </div>
  );
};
