import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import {
  getShapeBounds,
  rotateShape,
  type GameItem,
  type PlacedItem,
  type Rotation,
} from '../../shared/game/index.ts';
import {
  BlueButterflyImg,
  GoldButterflyImg,
  LadybugDecor,
  SmallSucculentImg,
  YarnPinkImg,
} from './CozyDecor.tsx';
import { ItemSprite } from './ItemSprite.tsx';

type ItemInventoryProps = {
  readonly items: readonly GameItem[];
  readonly placedItems: readonly PlacedItem[];
  readonly pendingRotations: Readonly<Record<string, Rotation>>;
  readonly selectedItemId: string | null;
  readonly draggingItemId: string | null;
  readonly trayRef?: RefObject<HTMLElement | null> | undefined;
  readonly onSelectItem: (itemId: string) => void;
  readonly onItemPointerDown?:
    | ((e: ReactPointerEvent<HTMLElement>, item: GameItem) => void)
    | undefined;
};

type TokenVisual = {
  readonly badgeClass: string;
  readonly symbol: string;
  readonly patternName: string;
};

const PALETTE_VISUALS: Record<GameItem['colorToken'], TokenVisual> = {
  rose: {
    badgeClass: 'bg-[#E27A48] text-[#1A110C]',
    symbol: '◆',
    patternName: 'amber diamond',
  },
  lavender: {
    badgeClass: 'bg-[#6AA9BE] text-[#1A110C]',
    symbol: '●',
    patternName: 'teal dot',
  },
  sage: {
    badgeClass: 'bg-[#7BA58F] text-[#1A110C]',
    symbol: '▲',
    patternName: 'sage triangle',
  },
  cream: {
    badgeClass: 'bg-[#F4B856] text-[#1A110C]',
    symbol: '★',
    patternName: 'gold star',
  },
  midnight: {
    badgeClass: 'bg-[#C9BEA8] text-[#1A110C]',
    symbol: '■',
    patternName: 'stone square',
  },
};

export const ItemInventory = ({
  items,
  placedItems,
  pendingRotations,
  selectedItemId,
  draggingItemId,
  trayRef,
  onSelectItem,
  onItemPointerDown,
}: ItemInventoryProps) => {
  const placedMap = new Map(placedItems.map((p) => [p.itemId, p]));

  return (
    <section
      ref={trayRef}
      aria-label="Cozy Kitties shelf"
      className="relative w-full rounded-xl bg-[#4B2D1E] border-2 border-[#1A110C] p-1.5 sm:cozy-lounge-panel sm:knit-blanket-pattern sm:p-3 lg:paw-mat-pattern lg:rounded-xl lg:p-3 flex flex-col gap-1 sm:gap-2"
    >
      {/* Version 3 (Mobile Pocket Cozy): Butterflies on right edge + yarn & ladybug on bottom-left */}
      <div
        aria-hidden="true"
        className="sm:hidden pointer-events-none absolute -top-1 -right-1 z-25 flex flex-col gap-2"
      >
        <BlueButterflyImg className="w-4 h-3.5" />
        <GoldButterflyImg className="w-4 h-3.5 translate-x-0.5" />
      </div>
      <div
        aria-hidden="true"
        className="sm:hidden pointer-events-none absolute -bottom-1.5 -left-1 z-25 flex items-end gap-0.5"
      >
        <YarnPinkImg className="w-5 h-4" />
        <LadybugDecor className="w-3 h-3" />
      </div>

      {/* Version 2 (Tablet) & Version 1 (Desktop) corner accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -top-5 -right-2 z-20"
      >
        <SmallSucculentImg className="w-6 h-7" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -bottom-2.5 -right-2 z-20"
      >
        <YarnPinkImg className="w-7 h-6" />
      </div>

      <div className="flex items-baseline justify-between gap-2 px-2 bg-[#3A2217] lg:wood-shelf border-2 border-[#1A110C] rounded-lg py-0.5">
        <h2 className="pixel-heading text-[10px] sm:text-xs font-bold text-[#FFE394]">
          Cozy Kitties
        </h2>
        <span className="text-[10px] sm:text-[11px] font-semibold text-[#FAF0DC] whitespace-nowrap">
          2×Tap rotates
        </span>
      </div>

      <div
        className={`grid gap-1 sm:gap-2 ${
          items.length <= 6
            ? 'grid-cols-3 sm:grid-cols-6 lg:grid-cols-2'
            : 'grid-cols-4 sm:grid-cols-4 lg:grid-cols-2'
        }`}
      >
        {items.map((item) => {
          const placed = placedMap.get(item.id);
          const isPacked = placed !== undefined;
          const isSelected = selectedItemId === item.id;
          const isDragging = draggingItemId === item.id;
          const rotation = placed?.rotation ?? pendingRotations[item.id] ?? 0;
          const bounds = getShapeBounds(rotateShape(item.baseCells, rotation));
          const tokenVisual = PALETTE_VISUALS[item.colorToken];

          return (
            <button
              key={item.id}
              type="button"
              data-cat-card="true"
              onClick={() => onSelectItem(item.id)}
              onPointerDown={
                onItemPointerDown ? (e) => onItemPointerDown(e, item) : undefined
              }
              aria-pressed={isSelected}
              aria-label={`${item.name}, ${tokenVisual.patternName}, ${bounds.width} by ${bounds.height}, ${rotation} degrees${
                isPacked ? ', packed in crate' : ', on shelf'
              }`}
              className={`touch-none select-none relative rounded-lg sm:rounded-xl min-h-[48px] min-w-[44px] flex flex-col items-center justify-between gap-0.5 p-1 sm:p-1.5 border-2 border-[#1A110C] transition-transform duration-100 cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
                isSelected
                  ? 'bg-[#FFE6AA] ring-2 ring-[#F4B856] shadow-[3px_5px_0_#1A110C]'
                  : isPacked
                    ? 'bg-[#C9B48D] opacity-85 shadow-[2px_2px_0_#1A110C]'
                    : 'bg-[#F3E2BD] hover:bg-[#FAF0DC] shadow-[2px_2px_0_#1A110C]'
              } ${isDragging ? 'opacity-35' : ''}`}
              style={
                isSelected
                  ? { transform: 'translate3d(0, -2px, 0)' }
                  : undefined
              }
            >
              {/* Colorblind-safe geometric symbol + dimensions & angle/check */}
              <div className="w-full flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold tabular-nums leading-none">
                <span
                  className={`px-1 py-0.5 rounded border border-[#1A110C] inline-flex items-center gap-0.5 ${tokenVisual.badgeClass}`}
                >
                  <span aria-hidden="true">{tokenVisual.symbol}</span>
                  <span>
                    {bounds.width}×{bounds.height}
                  </span>
                </span>
                {isPacked ? (
                  <span className="text-[#26543A] font-black">✓</span>
                ) : (
                  <span className="text-[#4B2D1E] font-bold">{rotation}°</span>
                )}
              </div>

              {/* Cat portrait slot */}
              <div
                className={`relative w-full py-0.5 px-1 rounded-md border border-[#1A110C] flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#6F4329]'
                    : isPacked
                      ? 'bg-[#563827]'
                      : 'bg-[#4B2B1B]'
                }`}
              >
                <div className="relative w-9 h-6 sm:w-12 sm:h-9 flex items-center justify-center">
                  {isSelected && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-1 bg-[#1A110C] opacity-45"
                      style={{ transform: 'translate3d(0, 2px, 0)' }}
                    />
                  )}
                  <div
                    className="relative max-w-full max-h-full"
                    style={{
                      aspectRatio: `${bounds.width} / ${bounds.height}`,
                      width:
                        bounds.width >= bounds.height
                          ? '100%'
                          : `${(bounds.width / bounds.height) * 85}%`,
                      height:
                        bounds.height > bounds.width
                          ? '100%'
                          : `${(bounds.height / bounds.width) * 85}%`,
                      transform: isSelected
                        ? 'translate3d(0, -2px, 0)'
                        : undefined,
                    }}
                  >
                    <ItemSprite
                      item={item}
                      rotation={rotation}
                      animateIdle={!isPacked && !isDragging && !isSelected}
                    />
                  </div>
                </div>
              </div>

              <span className="text-[9px] sm:text-[11px] font-extrabold text-[#1A110C] truncate max-w-full leading-tight">
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
