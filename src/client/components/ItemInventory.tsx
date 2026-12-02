import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import {
  getShapeBounds,
  rotateShape,
  type GameItem,
  type PlacedItem,
  type Rotation,
} from '../../shared/game/index.ts';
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

const PALETTE_BADGE_BG: Record<GameItem['colorToken'], string> = {
  rose: 'bg-[#E9BFCB]',
  lavender: 'bg-[#B8B5DC]',
  sage: 'bg-[#A9CDBE]',
  cream: 'bg-[#F1D9A8]',
  midnight: 'bg-[#52617C] text-[#FFFDF8]',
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
      aria-label="Travel items tray"
      className="pixel-panel w-full p-2.5 sm:p-3 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="pixel-heading text-xs sm:text-sm font-bold text-[#2D3548]">
          Items to Pack
        </h2>
        <span className="text-[11px] font-semibold text-[#52617C]">
          Drag into suitcase or tap to select
        </span>
      </div>

      <div
        className={`grid gap-2 ${
          items.length <= 6
            ? 'grid-cols-3 sm:grid-cols-6 lg:grid-cols-2'
            : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-2'
        }`}
      >
        {items.map((item) => {
          const placed = placedMap.get(item.id);
          const isPacked = placed !== undefined;
          const isSelected = selectedItemId === item.id;
          const isDragging = draggingItemId === item.id;
          const rotation = placed?.rotation ?? pendingRotations[item.id] ?? 0;
          const bounds = getShapeBounds(rotateShape(item.baseCells, rotation));

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item.id)}
              onPointerDown={
                onItemPointerDown ? (e) => onItemPointerDown(e, item) : undefined
              }
              aria-pressed={isSelected}
              aria-label={`${item.name}, ${item.baseCells.length} cells${
                isPacked ? ', packed' : ', available'
              }`}
              className={`touch-none select-none relative flex flex-col items-center justify-between gap-1.5 p-2 border-2 border-[#2D3548] transition-all cursor-grab active:cursor-grabbing ${
                isSelected
                  ? 'bg-[#FFFDF8] ring-2 ring-[#52617C] shadow-[3px_3px_0_#2D3548] -translate-y-0.5'
                  : isPacked
                    ? 'bg-[#E6DAC5] shadow-[2px_2px_0_#2D3548]'
                    : 'bg-[#FFFDF8] hover:bg-[#FBF0D6] shadow-[2px_2px_0_#2D3548]'
              } ${isDragging ? 'opacity-35' : ''}`}
            >
              {/* Status or size badge */}
              <div className="w-full flex items-center justify-between gap-1">
                <span
                  className={`px-1 py-0.5 text-[9px] font-bold border border-[#2D3548] leading-none ${
                    PALETTE_BADGE_BG[item.colorToken]
                  }`}
                >
                  {bounds.width}×{bounds.height}
                </span>
                {isPacked ? (
                  <span className="px-1 py-0.5 text-[9px] font-bold bg-[#A9CDBE] text-[#2D3548] border border-[#2D3548] leading-none">
                    OK
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-[#52617C] leading-none">
                    {rotation}°
                  </span>
                )}
              </div>

              {/* Pixel sprite preview */}
              <div className="w-12 h-10 sm:w-14 sm:h-12 flex items-center justify-center">
                <div
                  className="max-w-full max-h-full"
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
                  }}
                >
                  <ItemSprite item={item} rotation={rotation} />
                </div>
              </div>

              <span className="text-[11px] font-bold text-[#2D3548] truncate max-w-full leading-tight">
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
