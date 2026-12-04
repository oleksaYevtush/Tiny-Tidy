type CellPreviewState = 'none' | 'valid' | 'invalid' | 'hint';

type GridCellProps = {
  readonly x: number;
  readonly y: number;
  readonly occupiedBy: string | null;
  readonly previewState: CellPreviewState;
  readonly isKeyboardCursor?: boolean;
  readonly onCellClick?: ((x: number, y: number) => void) | undefined;
  readonly onCellFocus?: ((x: number, y: number) => void) | undefined;
};

export const GridCell = ({
  x,
  y,
  occupiedBy,
  previewState,
  isKeyboardCursor = false,
  onCellClick,
  onCellFocus,
}: GridCellProps) => {
  const isAlt = (x + y) % 2 === 1;
  let bgClass = isAlt ? 'bg-[#E2C997]' : 'bg-[#E7CFA0]';
  let borderClass = 'border-[#B69666]';

  if (occupiedBy !== null && previewState === 'none') {
    bgClass = 'bg-[#D2B17A]';
  }

  if (previewState === 'valid') {
    bgClass = 'bg-[#69A37E]';
    borderClass = 'border-[#1A110C]';
  } else if (previewState === 'invalid') {
    bgClass = 'bg-[#D96B65]';
    borderClass = 'border-[#7D1E1A]';
  } else if (previewState === 'hint') {
    bgClass = 'bg-[#F4B856]';
    borderClass = 'border-[#1A110C]';
  }

  return (
    <button
      type="button"
      data-grid-cell="true"
      data-cell-x={x}
      data-cell-y={y}
      onClick={onCellClick ? () => onCellClick(x, y) : undefined}
      onFocus={onCellFocus ? () => onCellFocus(x, y) : undefined}
      aria-label={`Crate cell column ${x + 1} row ${y + 1}${
        occupiedBy ? ', occupied' : ', empty'
      }${previewState === 'valid' ? ', fits here' : previewState === 'invalid' ? ', blocked' : ''}`}
      className={`relative w-full h-full border ${borderClass} ${bgClass} transition-colors duration-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1A110C]`}
    >
      {/* Top-left corner square peg dot matching the reference tile cells */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[10%] left-[10%] w-[clamp(2px,7%,4px)] aspect-square bg-[#9E7E50]/80"
      />
      {isKeyboardCursor && previewState === 'none' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 border-2 border-[#1A110C]"
        />
      )}
      {previewState === 'valid' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 border-2 border-dashed border-[#1A110C]/80 flex items-center justify-center"
        >
          <span className="w-1.5 h-1.5 bg-[#FAF0DC]" />
        </span>
      )}
      {previewState === 'invalid' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 border-2 border-[#5E110E] flex items-center justify-center text-[10px] font-black leading-none text-[#FAF0DC]"
        >
          ×
        </span>
      )}
    </button>
  );
};
