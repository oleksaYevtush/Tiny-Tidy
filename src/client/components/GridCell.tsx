type CellPreviewState = 'none' | 'valid' | 'invalid' | 'hint';

type GridCellProps = {
  readonly x: number;
  readonly y: number;
  readonly occupiedBy: string | null;
  readonly previewState: CellPreviewState;
  readonly onCellClick?: ((x: number, y: number) => void) | undefined;
};

export const GridCell = ({
  x,
  y,
  occupiedBy,
  previewState,
  onCellClick,
}: GridCellProps) => {
  let bgClass = 'bg-[#FBF0D6]';
  let borderClass = 'border-[#CFAF72]';

  if (occupiedBy !== null && previewState === 'none') {
    bgClass = 'bg-[#EFE0C2]';
  }

  if (previewState === 'valid') {
    bgClass = 'bg-[#A9CDBE]';
    borderClass = 'border-[#2D3548]';
  } else if (previewState === 'invalid') {
    bgClass = 'bg-[#F3B6C2]';
    borderClass = 'border-[#D95F76]';
  } else if (previewState === 'hint') {
    bgClass = 'bg-[#F1D9A8]';
    borderClass = 'border-[#52617C]';
  }

  return (
    <button
      type="button"
      onClick={onCellClick ? () => onCellClick(x, y) : undefined}
      aria-label={`Suitcase cell column ${x + 1} row ${y + 1}${
        occupiedBy ? `, occupied` : ', empty'
      }`}
      className={`relative w-full h-full border ${borderClass} ${bgClass} transition-colors duration-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52617C]`}
    >
      {/* Subtle inner pixel stitch corner dot */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 w-1 h-1 bg-[#CFAF72]/50"
      />
      {previewState === 'valid' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 border-2 border-dashed border-[#2D3548]/60"
        />
      )}
      {previewState === 'invalid' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 border-2 border-[#D95F76]"
        />
      )}
    </button>
  );
};
