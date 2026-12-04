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
      ? 'max-w-[274px] sm:max-w-[392px] lg:max-w-[446px]'
      : level.rows >= 5
        ? 'max-w-[244px] sm:max-w-[356px] lg:max-w-[404px]'
        : 'max-w-[266px] sm:max-w-[376px] lg:max-w-[426px]';

  return (
    <div className="flex flex-col items-center w-full max-w-full pt-10 pb-1 pl-6 pr-2.5 sm:pt-14 sm:pl-9 sm:pr-3.5 lg:pt-16 lg:pl-10 lg:pr-3.5">
      {/* Unified Cozy Craft Room Frame (matches reference Canva_-_download_fff9dc4b.png across Mobile, Tablet & PC) */}
      <div
        className={`relative w-full ${shellMaxWidthClass} craft-wall-mat rounded-b-xl rounded-t-[2px] px-4 pt-6 pb-6 sm:px-7 sm:pt-9 sm:pb-8 lg:px-8 lg:pt-11 lg:pb-9`}
      >
        {/* Top wooden shelf overhanging left & right with all 7 user PNG props perched across */}
        <div
          aria-hidden="true"
          className="wood-shelf pointer-events-none absolute -top-2 -left-2 -right-2 h-2.5 sm:-top-2.5 sm:-left-3 sm:-right-3 sm:h-3 lg:h-3.5 rounded-[3px] z-25"
        >
          <PixelSparkle className="w-3 h-3 sm:w-4 sm:h-4 absolute -top-8 sm:-top-11 lg:-top-12 left-[25%] opacity-90" />
          <div className="absolute bottom-full left-1.5 right-1.5 sm:left-2.5 sm:right-2.5 flex items-end justify-between gap-0.5 -mb-[2px]">
            <SleepingOrangeCatImg className="w-12 h-7 sm:w-[74px] sm:h-[42px] lg:w-[86px] lg:h-[48px] shrink-0" />
            <YarnPinkImg className="w-5 h-5 sm:w-8 sm:h-7 lg:w-9 lg:h-8 -ml-0.5 shrink-0" />
            <PlantPotOneImg className="w-5 h-6 sm:w-8 sm:h-9 lg:w-9 lg:h-10 shrink-0" />
            <PlantPotTwoImg className="w-5 h-6 sm:w-7 sm:h-8 lg:w-8 lg:h-9 shrink-0" />
            <BooksMouseImg className="w-6 h-7 sm:w-8 sm:h-9 lg:w-9 lg:h-10 shrink-0" />
            <PlantPotThreeImg className="w-4 h-5 sm:w-6 sm:h-7 lg:w-7 lg:h-8 shrink-0" />
            <TallPottedPlantImg className="w-8 h-8 sm:w-11 sm:h-11 lg:w-13 lg:h-12 shrink-0" />
          </div>
        </div>

        {/* Left & right draped Edison string light garlands tucked under the top shelf */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-0.5 right-0.5 flex items-start justify-between z-20 overflow-hidden"
        >
          <LampGarlandImg
            className="w-18 h-6 sm:w-28 sm:h-9 lg:w-34 lg:h-11 -rotate-[12deg] origin-top-right"
            finaleActive={finaleActive}
          />
          <LampGarlandImg
            className="w-18 h-6 sm:w-28 sm:h-9 lg:w-34 lg:h-11 -scale-x-100 rotate-[12deg] origin-top-left"
            finaleActive={finaleActive}
          />
        </div>

        {/* Left protruding micro-shelves: Retro CRT Monitor (upper) & Mouse on Books (lower) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[34%] -left-5 sm:-left-8 lg:-left-9 z-25 flex flex-col items-center"
        >
          <RetroMonitorImg className="w-7 h-6 sm:w-10 sm:h-9 lg:w-11 lg:h-10 -mb-[2px]" />
          <div className="wood-shelf w-8 h-1.5 sm:w-11 sm:h-2 lg:w-12 lg:h-2 rounded-[2px]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[62%] -left-5 sm:-left-8 lg:-left-9 z-25 flex flex-col items-center"
        >
          <BooksMouseImg className="w-7 h-8 sm:w-9 sm:h-11 lg:w-10 lg:h-12 -mb-[2px]" />
          <div className="wood-shelf w-8 h-1.5 sm:w-11 sm:h-2 lg:w-12 lg:h-2 rounded-[2px]" />
        </div>

        {/* Neat tan pixel paw prints stamped into the walnut mat borders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 sm:bottom-8 lg:bottom-9 left-1 sm:left-1.5 lg:left-2 flex flex-col items-center gap-2 sm:gap-3.5 z-10"
        >
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-11 sm:top-16 lg:top-18 bottom-7 sm:bottom-9 lg:bottom-10 right-1 sm:right-1.5 lg:right-2 flex flex-col items-center justify-between z-10"
        >
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 sm:bottom-1.5 lg:bottom-2 left-5 right-5 sm:left-8 sm:right-8 flex items-center justify-between z-10"
        >
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
          <WalnutPawPrint className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
        </div>

        {/* Inner Honey-Oak Wooden Grid Frame + 4 Carved Paw Medallions + 2 Perched Cats */}
        <div className="wood-frame relative w-full rounded-[4px] p-2 sm:p-3 lg:p-3.5 z-15">
          {/* Grey sleeping cat & Calico peeking cat perched directly on top beam of wooden frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[18px] sm:-top-[26px] lg:-top-[30px] left-[16%] right-[19%] flex items-end justify-between z-25"
          >
            <SleepingGreyCatImg className="w-11 h-6 sm:w-16 sm:h-9 lg:w-[70px] lg:h-[40px]" />
            <PeekingCalicoCatImg className="w-8 h-5 sm:w-11 sm:h-7 lg:w-[50px] lg:h-[32px] translate-y-[3px] sm:translate-y-[4px]" />
          </div>

          {/* 4 Carved Square Wooden Paw Corner Medallions */}
          <PawCornerCap className="pointer-events-none absolute -top-1.5 -left-1.5 sm:-top-2 sm:-left-2 w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 z-25" />
          <PawCornerCap className="pointer-events-none absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 z-25" />
          <PawCornerCap className="pointer-events-none absolute -bottom-1.5 -left-1.5 sm:-bottom-2 sm:-left-2 w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 z-25" />
          <PawCornerCap className="pointer-events-none absolute -bottom-1.5 -right-1.5 sm:-bottom-2 sm:-right-2 w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 z-25" />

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
  );
};
