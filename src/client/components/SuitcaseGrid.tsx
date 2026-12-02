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
import { GridCell } from './GridCell.tsx';
import { ItemSprite } from './ItemSprite.tsx';

export type BoardPreview = {
  readonly itemId: string;
  readonly position: GridPosition;
  readonly rotation: Rotation;
  readonly cells: readonly GridPosition[];
  readonly valid: boolean;
};

type SuitcaseGridProps = {
  readonly level: LevelConfig;
  readonly placedItems: readonly PlacedItem[];
  readonly selectedItemId: string | null;
  readonly draggingItemId: string | null;
  readonly preview: BoardPreview | null;
  readonly hintCells: readonly GridPosition[];
  readonly gridRef?: RefObject<HTMLDivElement | null> | undefined;
  readonly onCellClick?: ((x: number, y: number) => void) | undefined;
  readonly onPlacedItemPointerDown?:
    | ((
        e: ReactPointerEvent<HTMLElement>,
        placed: PlacedItem,
        cellOffset: GridPosition
      ) => void)
    | undefined;
  readonly onSelectItem: (itemId: string) => void;
};

export const SuitcaseGrid = ({
  level,
  placedItems,
  selectedItemId,
  draggingItemId,
  preview,
  hintCells,
  gridRef,
  onCellClick,
  onPlacedItemPointerDown,
  onSelectItem,
}: SuitcaseGridProps) => {
  const boardGrid = buildBoardGrid(level, placedItems);

  const previewKeys = new Set(
    preview ? preview.cells.map((c) => `${c.x},${c.y}`) : []
  );
  const hintKeys = new Set(hintCells.map((c) => `${c.x},${c.y}`));

  return (
    <div className="flex flex-col items-center w-full">
      {/* Pixel suitcase top leather handle & luggage tag */}
      <div className="relative flex items-center justify-center w-36 sm:w-44 h-6">
        <div className="w-24 sm:w-28 h-5 bg-[#8C6245] border-3 border-b-0 border-[#2D3548] flex items-center justify-center">
          <div className="w-14 sm:w-16 h-2 bg-[#C99D6B] border border-[#2D3548]" />
        </div>
        {/* Cozy luggage tag */}
        <div
          aria-hidden="true"
          className="absolute -right-2 top-1 w-6 h-4 bg-[#F1D9A8] border-2 border-[#2D3548] flex items-center justify-center"
        >
          <span className="w-2 h-1 bg-[#E9BFCB]" />
        </div>
      </div>

      {/* Outer suitcase shell */}
      <div className="relative w-full max-w-[360px] sm:max-w-[420px] bg-[#52617C] border-4 border-[#2D3548] p-2.5 sm:p-3.5 shadow-[6px_6px_0_#2D3548]">
        {/* Twin brass clasps */}
        <div
          aria-hidden="true"
          className="absolute -top-2 left-8 sm:left-10 w-5 h-3 bg-[#F1D9A8] border-2 border-[#2D3548]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-2 right-8 sm:right-10 w-5 h-3 bg-[#F1D9A8] border-2 border-[#2D3548]"
        />

        {/* Corner pixel rivets */}
        <span
          aria-hidden="true"
          className="absolute top-1 left-1 w-1.5 h-1.5 bg-[#B8B5DC]"
        />
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#B8B5DC]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-[#B8B5DC]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-[#B8B5DC]"
        />

        {/* Inner cream stitched suitcase lining */}
        <div className="bg-[#E5C99B] border-2 border-[#2D3548] p-1.5 sm:p-2">
          <div
            ref={gridRef}
            className="relative w-full overflow-hidden touch-none select-none border-2 border-[#2D3548] bg-[#FBF0D6]"
            style={{
              aspectRatio: `${level.cols} / ${level.rows}`,
            }}
          >
            {/* Base grid cells */}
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
                  return (
                    <GridCell
                      key={key}
                      x={cell.x}
                      y={cell.y}
                      occupiedBy={cell.occupiedBy}
                      previewState={previewState}
                      onCellClick={onCellClick}
                    />
                  );
                })
              )}
            </div>

            {/* Ghost placement preview sprite */}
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
                  className={`pointer-events-none absolute z-10 p-0.5 transition-all duration-75 ${
                    preview.valid ? 'opacity-70' : 'opacity-45'
                  }`}
                  style={{
                    left: `${(preview.position.x / level.cols) * 100}%`,
                    top: `${(preview.position.y / level.rows) * 100}%`,
                    width: `${(bounds.width / level.cols) * 100}%`,
                    height: `${(bounds.height / level.rows) * 100}%`,
                  }}
                >
                  <ItemSprite item={previewItem} rotation={preview.rotation} />
                </div>
              );
            })()}

            {/* Placed items overlay */}
            {placedItems.map((placed) => {
              const item = level.items.find((i) => i.id === placed.itemId);
              if (!item) return null;
              const isDraggingThis = draggingItemId === placed.itemId;
              const rotatedCells = rotateShape(item.baseCells, placed.rotation);
              const bounds = getShapeBounds(rotatedCells);
              const isSelected = selectedItemId === placed.itemId;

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
                  <div
                    className={`relative w-full h-full ${
                      isSelected
                        ? 'drop-shadow-[0_0_0_2px_#2D3548] brightness-105'
                        : ''
                    }`}
                  >
                    <ItemSprite item={item} rotation={placed.rotation} />
                  </div>

                  {/* Interactive hitboxes ONLY on actual occupied cells (safe for L-shapes!) */}
                  {rotatedCells.map((cell) => (
                    <button
                      key={`${placed.itemId}-${cell.x}-${cell.y}`}
                      type="button"
                      aria-label={`Move or select ${item.name}`}
                      onClick={() => onSelectItem(placed.itemId)}
                      onPointerDown={
                        onPlacedItemPointerDown
                          ? (e) => onPlacedItemPointerDown(e, placed, cell)
                          : undefined
                      }
                      className="pointer-events-auto touch-none absolute cursor-grab active:cursor-grabbing bg-transparent focus:outline-none"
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
          </div>
        </div>
      </div>
    </div>
  );
};
