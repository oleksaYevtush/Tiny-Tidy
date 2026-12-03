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
  CatBuntingImg,
  CatMugImg,
  CraftFairyLightsBar,
  DrapedCreamBlanketImg,
  FishCatSproutImg,
  FringedKnitThrowImg,
  HangingFeathersImg,
  LanternGarlandBar,
  PawCoasterImg,
  PawCornerCap,
  PawSticker,
  PeekingCalicoCatImg,
  RetroMonitorImg,
  SleepingGreyCatImg,
  SleepingOrangeCatImg,
  SmallSucculentImg,
  TallPottedPlantImg,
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
      ? 'max-w-[272px] sm:max-w-[392px] lg:max-w-[448px]'
      : level.rows >= 5
        ? 'max-w-[238px] sm:max-w-[356px] lg:max-w-[396px]'
        : 'max-w-[254px] sm:max-w-[376px] lg:max-w-[424px]';

  return (
    <div className="flex flex-col items-center w-full sm:pt-4 lg:pt-9">
      {/* Unified responsive outer frame:
          - Mobile (<640px): VERSION 3 Pocket Cozy screen housing inside the handheld wood casing
          - Tablet (640-1023px): VERSION 2 Cozy Living Room knitted sweater frame
          - Desktop (>=1024px): VERSION 1 Cozy Craft Room paw-print mat + top wood shelf + micro-shelves */}
      <div
        className={`relative w-full ${shellMaxWidthClass} bg-[#45281C] rounded-xl border-2 border-[#1A110C] px-4 pt-6 pb-4 sm:bg-transparent sm:knit-blanket-pattern sm:rounded-2xl sm:border-3 sm:p-4 sm:shadow-[4px_5px_0_#1A110C] lg:paw-mat-pattern lg:rounded-xl lg:px-7 lg:pt-9 lg:pb-5 lg:shadow-[5px_6px_0_#1A110C]`}
      >
        {/* ================= VERSION 1: DESKTOP / PC • COZY CRAFT ROOM ================= */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none"
        >
          {/* Top wooden shelf overhanging left/right */}
          <div className="wood-shelf absolute -top-2 -left-3 -right-3 h-3 rounded-[3px] z-25">
            {/* Shelf props resting directly along the top plank */}
            <div className="absolute bottom-full left-4 right-3 flex items-end justify-between gap-1 -mb-[2px]">
              <div className="flex items-end gap-1.5">
                <SleepingOrangeCatImg className="w-[62px] h-[34px]" />
                <YarnPinkImg className="w-7 h-6" />
              </div>
              <div className="flex items-end gap-1">
                <SmallSucculentImg className="w-6 h-7" />
                <SmallSucculentImg className="w-6 h-7" />
                <BooksMouseImg className="w-8 h-9" />
                <SmallSucculentImg className="w-5 h-6" />
                <TallPottedPlantImg className="w-10 h-11" />
              </div>
            </div>
          </div>

          {/* Left & right draped glowing Edison fairy lights under the shelf */}
          <CraftFairyLightsBar
            className="absolute top-1 left-0 right-0 h-11 z-20"
            finaleActive={finaleActive}
          />

          {/* Left protruding micro-shelves with Retro Monitor & Mouse on Books */}
          <div className="absolute top-16 -left-8 z-25 flex flex-col items-center">
            <RetroMonitorImg className="w-8 h-8 -mb-0.5" />
            <div className="wood-shelf w-10 h-2 rounded-[2px]" />
          </div>
          <div className="absolute bottom-11 -left-8 z-25 flex flex-col items-center">
            <BooksMouseImg className="w-8 h-9 -mb-0.5" />
            <div className="wood-shelf w-10 h-2 rounded-[2px]" />
          </div>
        </div>

        {/* ================= VERSION 2: TABLET • COZY LIVING ROOM ================= */}
        <div
          aria-hidden="true"
          className="hidden sm:block lg:hidden pointer-events-none"
        >
          <div className="absolute -top-4 -left-3 z-25">
            <div className="relative">
              <DrapedCreamBlanketImg className="w-20 h-20" />
              <SleepingGreyCatImg className="w-14 h-8 -top-3.5 left-1 absolute" />
            </div>
          </div>
          <div className="absolute top-0 left-16 right-12 z-20">
            <CatBuntingImg className="w-full h-9" />
          </div>
          <div className="absolute -top-7 -right-2.5 z-25">
            <TallPottedPlantImg className="w-11 h-12" />
          </div>
          <div className="absolute bottom-16 -left-3 -rotate-12 z-25">
            <SmallSucculentImg className="w-6 h-7" />
          </div>
          <div className="absolute top-1/3 -right-3 z-25 flex flex-col items-center gap-4">
            <PawCoasterImg className="w-6 h-6" />
            <FishCatSproutImg className="w-9 h-6" />
          </div>
          <div className="absolute -bottom-4 -left-4 -rotate-[22deg] z-25">
            <FringedKnitThrowImg className="w-24 h-19" />
          </div>
        </div>

        {/* ================= VERSION 3: MOBILE • POCKET COZY ================= */}
        <div
          aria-hidden="true"
          className="sm:hidden pointer-events-none"
        >
          {/* Hanging brass lanterns + center calico cat + right pastel feathers */}
          <div className="absolute top-0 left-1 right-1 z-25">
            <LanternGarlandBar className="w-full h-6" finaleActive={finaleActive} />
            <PeekingCalicoCatImg className="w-8 h-5 absolute top-0.5 left-1/2 -translate-x-1/2" />
            <HangingFeathersImg className="w-5 h-9 absolute top-0.5 -right-1" />
          </div>

          {/* 4 White paw-print bezel stickers */}
          <PawSticker className="w-3.5 h-3.5 absolute top-11 left-0.5 z-20" />
          <PawSticker className="w-3.5 h-3.5 absolute bottom-9 left-0.5 z-20" />
          <PawSticker className="w-3.5 h-3.5 absolute top-12 right-0.5 z-20" />
          <PawSticker className="w-3.5 h-3.5 absolute bottom-10 right-0.5 z-20" />

          {/* Bottom ledge props sitting on the screen rim above the card tray */}
          <div className="absolute -bottom-2.5 left-3 z-25 flex items-end gap-0.5">
            <CatMugImg className="w-6 h-7" />
            <YarnPinkImg className="w-5 h-4 -ml-1" />
          </div>
          <div className="absolute -bottom-2 right-2 z-25">
            <SleepingGreyCatImg className="w-12 h-7" />
          </div>
        </div>

        {/* ================= WOODEN GRID FRAME + 4 PAW MEDALLIONS ================= */}
        <div className="relative w-full border-2 border-[#1A110C] rounded-md bg-[#E7CFA0] sm:wood-frame sm:p-2 sm:rounded-lg">
          {/* Desktop peeking cats perched directly on top of the wooden grid frame */}
          <div
            aria-hidden="true"
            className="hidden lg:flex pointer-events-none absolute -top-6 left-10 right-10 items-end justify-between z-25"
          >
            <SleepingGreyCatImg className="w-14 h-8" />
            <PeekingCalicoCatImg className="w-10 h-6" />
          </div>

          {/* 4 Carved Square Paw-Print Corner Medallions (Tablet & Desktop) */}
          <PawCornerCap className="hidden sm:block pointer-events-none absolute -top-2 -left-2 w-5 h-5 z-25" />
          <PawCornerCap className="hidden sm:block pointer-events-none absolute -top-2 -right-2 w-5 h-5 z-25" />
          <PawCornerCap className="hidden sm:block pointer-events-none absolute -bottom-2 -left-2 w-5 h-5 z-25" />
          <PawCornerCap className="hidden sm:block pointer-events-none absolute -bottom-2 -right-2 w-5 h-5 z-25" />

          <div
            ref={gridRef}
            className="relative w-full overflow-hidden touch-none select-none sm:border-2 sm:border-[#1A110C] bg-[#E7CFA0]"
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
